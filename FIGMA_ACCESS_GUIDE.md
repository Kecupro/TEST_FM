# Hướng dẫn truy cập Admin để render Figma

## Cách truy cập Admin mà không cần đăng nhập

Để có thể truy cập trang admin và render giao diện Figma mà không cần đăng nhập, bạn có thể sử dụng URL parameter `skipAuth=true`.

### Cách sử dụng:

1. **Truy cập trang admin chính:**
   ```
   http://localhost:3000/admin?skipAuth=true
   ```

2. **Truy cập các trang con của admin:**
   ```
   http://localhost:3000/admin/products?skipAuth=true
   http://localhost:3000/admin/users?skipAuth=true
   http://localhost:3000/admin/orders?skipAuth=true
   ```

### Tính năng:

- ✅ Bỏ qua hoàn toàn authentication
- ✅ Tạo user giả với quyền Super Admin (role = 2)
- ✅ Có thể truy cập tất cả các trang admin
- ✅ Có thể sử dụng tất cả các chức năng admin
- ✅ Tất cả các trang quản lý người dùng đã được cập nhật để hỗ trợ skipAuth:
  - Trang danh sách người dùng (`/admin/users`)
  - Trang thêm người dùng (`/admin/users/addUser`)
  - Trang sửa người dùng (`/admin/users/editUser/[id]`)
  - Trang chi tiết người dùng (`/admin/users/[id]`)
  - Trang tài khoản admin (`/admin/account`)
- ✅ Khi click "Đăng xuất" sẽ tắt chế độ skipAuth và reload trang

### Lưu ý bảo mật:

⚠️ **CHỈ SỬ DỤNG CHO MỤC ĐÍCH DEVELOPMENT VÀ RENDER FIGMA**

- Không sử dụng trong production
- Không commit code này lên repository chính
- Chỉ dùng để test giao diện và render Figma

### Cách tắt chế độ skipAuth:

1. Click nút "Đăng xuất" trong dropdown menu
2. Hoặc xóa `?skipAuth=true` khỏi URL và reload trang

### Ví dụ sử dụng:

```bash
# Truy cập dashboard admin
http://localhost:3000/admin?skipAuth=true

# Truy cập quản lý sản phẩm
http://localhost:3000/admin/products?skipAuth=true

# Truy cập quản lý người dùng
http://localhost:3000/admin/users?skipAuth=true
```
