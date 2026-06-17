# Hướng dẫn cải thiện và tối ưu hóa Cơ sở dữ liệu (Database Improvements)

Tài liệu này tổng hợp chi tiết các vấn đề cần tối ưu hóa và cải tiến trong hệ thống Cơ sở dữ liệu MongoDB của dự án Trello Refactor để chuẩn bị cho môi trường chạy thực tế (Production-ready).

---

## 1. Thiết lập Chỉ mục (Database Indexing)

### Vấn đề:
Hiện tại, ngoài khóa chính mặc định `_id` được MongoDB tự động lập chỉ mục, các trường khác được sử dụng thường xuyên trong các câu lệnh truy vấn tìm kiếm hoặc join bảng (`email`, `username`, `boardId`, `columnId`, `inviteeId`,...) đều đang chạy ở chế độ quét toàn bộ collection (Colscan). Khi lượng dữ liệu lớn, hiệu năng ứng dụng sẽ bị sụt giảm nghiêm trọng.

### Giải pháp:
Thực hiện tạo các index phù hợp cho từng Collection. Bạn có thể thiết lập các câu lệnh tạo index này tại file cấu hình kết nối DB [mongodb.js](file:///c:/Users/Admin/Desktop/trello_refactor/be/src/config/mongodb.js) sau khi kết nối thành công, hoặc chạy một script migrate riêng biệt.

#### Các Index cần tạo:
1.  **Collection `users`**:
    *   *Email Index (Unique)*: Đảm bảo không bị trùng email và tìm kiếm user đăng nhập tức thời.
        ```javascript
        await db.collection('users').createIndex({ email: 1 }, { unique: true })
        ```
    *   *Username Index (Unique)*: Tăng tốc độ hiển thị và tìm kiếm profile.
        ```javascript
        await db.collection('users').createIndex({ username: 1 }, { unique: true })
        ```
2.  **Collection `boards`**:
    *   *Owner & Member Index*: Tối ưu hóa truy vấn lấy danh sách bảng mà một user tham gia.
        ```javascript
        await db.collection('boards').createIndex({ ownerIds: 1 })
        await db.collection('boards').createIndex({ memberIds: 1 })
        ```
3.  **Collection `columns`**:
    *   *BoardId Index*: Tối ưu tốc độ tải các cột thuộc về một bảng.
        ```javascript
        await db.collection('columns').createIndex({ boardId: 1 })
        ```
4.  **Collection `cards`**:
    *   *BoardId & ColumnId Index*: Tối ưu tốc độ lọc thẻ theo cột và bảng khi render giao diện Kanban.
        ```javascript
        await db.collection('cards').createIndex({ boardId: 1 })
        await db.collection('cards').createIndex({ columnId: 1 })
        ```
5.  **Collection `invitations`**:
    *   *InviteeId Index*: Tối ưu tốc độ tải danh sách thông báo lời mời của người dùng.
        ```javascript
        await db.collection('invitations').createIndex({ inviteeId: 1 })
        ```

---

## 2. Tách biệt Collection Bình luận (Comments Collection)

### Vấn đề:
Hiện tại, `comments` đang được nhúng (embedded) trực tiếp trong tài liệu của Card dưới dạng một mảng. MongoDB giới hạn kích thước tối đa của một document là **16MB**. 
Nếu một Card có quá nhiều bình luận qua nhiều tháng làm việc, tài liệu Card sẽ phình to vượt quá giới hạn 16MB hoặc làm chậm các truy vấn đọc/ghi cơ bản lên Card.

### Giải pháp:
Tách bình luận thành một Collection riêng biệt tên là `comments`.

#### Thiết kế Schema mới cho `comments`:
```javascript
const COMMENT_COLLECTION_SCHEMA = Joi.object({
  cardId: Joi.string().required().pattern(OBJECT_ID_RULE),
  userId: Joi.string().required().pattern(OBJECT_ID_RULE),
  userEmail: Joi.string().required(),
  userDisplayName: Joi.string().required(),
  userAvatar: Joi.string().required(),
  content: Joi.string().required(),
  commentedAt: Joi.date().timestamp('javascript').default(Date.now),
  _destroy: Joi.boolean().default(false)
})
```

#### Thay đổi trong logic code:
*   **BE**: Khi người dùng bình luận, thay vì gọi lệnh `unshift` cập nhật bảng `cards`, ta gọi lệnh `insertOne` vào bảng `comments`.
*   **Truy vấn**: Khi lấy chi tiết bảng hoặc chi tiết thẻ, thực hiện phép join bảng (`$lookup`) hoặc thực hiện một câu truy vấn riêng biệt lấy danh sách bình luận theo `cardId`, hỗ trợ phân trang (chỉ lấy 10-20 bình luận gần nhất).

---

## 3. Chuyển đổi sang cơ chế Xóa mềm (Soft Delete)

### Vấn đề:
Khi người dùng bấm xóa Column hoặc Card, hệ thống đang thực hiện xóa vật lý (Hard Delete) bằng câu lệnh `deleteOne` hoặc `deleteMany`. Nếu người dùng bấm nhầm, dữ liệu sẽ biến mất vĩnh viễn không thể khôi phục.

### Giải pháp:
Sử dụng cờ trạng thái xóa mềm để ẩn dữ liệu trên UI nhưng vẫn giữ lại trong Database.

#### Cách triển khai:
1.  Đảm bảo mọi Schema (`boards`, `columns`, `cards`) đều có trường:
    ```javascript
    _destroy: Joi.boolean().default(false)
    ```
2.  Khi người dùng xóa Column hoặc Card, thay vì gọi `deleteOne`, hãy dùng `updateOne` để cập nhật trạng thái xóa mềm:
    ```javascript
    await db.collection('columns').updateOne(
      { _id: new ObjectId(columnId) },
      { $set: { _destroy: true, updatedAt: Date.now() } }
    )
    ```
3.  **Cập nhật các câu truy vấn (Query)**: Trong toàn bộ các hàm tìm kiếm (`findOne`, `find`, `aggregate`), luôn luôn thêm điều kiện lọc:
    ```javascript
    { _destroy: false }
    ```
    để đảm bảo không lấy ra các dữ liệu đã bị xóa mềm lên giao diện.

---

## 4. Áp dụng Giao dịch đa bảng (Transactions)

### Vấn đề:
Khi tạo mới một Card, ta cần chạy 2 thao tác:
1.  Ghi Card mới vào collection `cards`.
2.  Thêm ID của Card vừa tạo vào mảng `cardOrderIds` của Column tương ứng.
Nếu bước 1 thành công mà bước 2 thất bại (do lỗi kết nối mạng, crash ứng dụng giữa chừng), cơ sở dữ liệu sẽ bị bất đồng bộ (Card tồn tại nhưng không hiển thị trên cột nào).

### Giải pháp:
Sử dụng tính năng Transaction của MongoDB (yêu cầu MongoDB chạy ở chế độ Replica Set - bắt buộc khi lên môi trường production).

#### Ví dụ mẫu triển khai Transaction trong NodeJS:
```javascript
import { mongodb } from '#~/config/mongodb.js'

const createNewCardTransaction = async (newCardData) => {
  // Lấy client kết nối hiện tại để bắt đầu session
  const client = mongodb.getClientInstance()
  const session = client.startSession()

  try {
    // Bắt đầu một Transaction
    session.startTransaction()

    // Thao tác 1: Tạo mới card trong transaction session
    const cardCollection = mongodb.GET_DB().collection('cards')
    const insertResult = await cardCollection.insertOne(newCardData, { session })
    const createdCardId = insertResult.insertedId

    // Thao tác 2: Đẩy ID card vào column's cardOrderIds
    const columnCollection = mongodb.GET_DB().collection('columns')
    await columnCollection.updateOne(
      { _id: new ObjectId(newCardData.columnId) },
      { $push: { cardOrderIds: createdCardId } },
      { session }
    )

    // Nếu cả hai bước thành công, commit lưu thay đổi vĩnh viễn
    await session.commitTransaction()
    return createdCardId
  } catch (error) {
    // Nếu có bất kỳ lỗi nào xảy ra ở bất cứ bước nào, hoàn tác (rollback) toàn bộ dữ liệu
    await session.abortTransaction()
    throw error
  } finally {
    // Kết thúc session
    await session.endSession()
  }
}
```
*Lưu ý: Để sử dụng `getClientInstance()`, bạn cần bổ sung hàm trả về `mongodbClientInstance` trong file [mongodb.js](file:///c:/Users/Admin/Desktop/trello_refactor/be/src/config/mongodb.js).*
