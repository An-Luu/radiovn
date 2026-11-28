# Làn Sóng

Web nghe radio tiếng Việt với bốn màn hình Khám phá, Kênh radio, Yêu thích và Tìm kiếm. Giao diện phát triển từ bộ demo Làn Sóng, dùng nền than ánh xanh, ảnh lưu trong project và thanh phát chung giữa các màn hình.

## Chạy trên máy

Dùng Node.js 24.x và npm. Tại thư mục chứa `package.json`:

```sh
npm ci
npm run dev
```

Mở http://localhost:3000 rồi chọn **Nghe trực tiếp**. Trình duyệt cần kết nối Internet để lấy âm thanh từ đài. Thao tác dừng ngắt kết nối; khi nghe tiếp, ứng dụng bắt lại sóng trực tiếp.

## Triển khai lên Vercel

1. Đưa nội dung thư mục này vào một kho Git và tạo **New Project** trên Vercel từ kho đó.
2. Chọn **Root Directory** là thư mục có `package.json`. Nếu đây là gốc kho, giữ mặc định.
3. Chọn framework **Next.js**, Node.js **24.x** và giữ lệnh build mặc định `npm run build`. Không thêm biến môi trường.
4. Chọn **Deploy**. Project dùng `output: 'export'`; bản build tĩnh nằm ở `out/`. Không cần cơ sở dữ liệu, tài khoản người nghe hay dịch vụ proxy.

Để chạy từ Vercel CLI, dùng `npx vercel` trong thư mục project và `npx vercel --prod` khi sẵn sàng xuất bản. [Tài liệu Vercel cho Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs).

## Kênh và trình phát

Danh mục có 31 kênh, gồm 26 kênh trong nước và 5 kênh quốc tế phát tiếng Việt. Dữ liệu nằm ngay trong `src/stations.json`, được đóng gói lúc build và dùng chung cho danh sách kênh, tìm kiếm, yêu thích và chuyển kênh. Giữ nguyên `id` khi đổi tên hoặc URL để bảo toàn kênh người nghe đã lưu.

Mỗi bản ghi có tên hiển thị, thể loại, mô tả có thể tìm kiếm, ảnh minh họa, trang nguồn và danh sách URL phát theo thứ tự ưu tiên. Luồng HLS dùng URL HTTPS với đường dẫn kết thúc bằng `.m3u8`; luồng MP3 phát trực tiếp qua phần tử audio của trình duyệt. Khi URL hết hạn hoặc nhà đài đổi lịch, đối chiếu trường `source` của kênh trước khi thay nguồn.

Trình phát ưu tiên HLS có sẵn của trình duyệt và tải hls.js khi cần. Kênh có nhiều nguồn sẽ thử nguồn kế tiếp nếu kết nối lỗi. Khi tất cả nguồn không khả dụng, người nghe có thể thử lại hoặc mở trang chính thức của kênh. Máy chủ nguồn cần cung cấp HTTPS và cho phép CORS để hls.js tải playlist và các đoạn âm thanh. Trên điện thoại, dùng phím âm lượng của thiết bị.

Điều hướng dùng URL fragment để giữ phiên phát và hỗ trợ nút quay lại. Tìm kiếm theo tên kênh, nội dung hoặc địa phương, có hoặc không dấu. Kênh yêu thích được lưu bằng localStorage trên trình duyệt hiện tại.

## Bảo trì

- `app/page.tsx` — giao diện và điều hướng.
- `app/style.css` — màu, chữ, khoảng cách và bố cục theo kích thước màn hình.
- `src/use-radio.ts` — phát, dừng, chuyển kênh và xử lý lỗi.
- `public/images/` — ảnh cục bộ trích từ bản thiết kế đã duyệt.

Sử dụng Next.js App Router, React, TypeScript, hls.js và Lucide React. Commit cả `package-lock.json` để triển khai cùng bộ phiên bản. Khi dùng GitHub với Dependabot được bật, cấu hình trong `.github/dependabot.yml` đề xuất cập nhật npm hằng tuần. Chạy `npm run build` sau khi đổi thư viện hoặc luồng phát.

