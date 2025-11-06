/**
 * Xử lý lỗi API hoặc exception và trả về thông báo thân thiện cho người dùng
 */

export function getErrorMessage(error: any): string {
  if (!error) return "Lỗi không xác định";

  // Lỗi từ axios (response có status)
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    if (data?.message) return data.message;
    if (status === 400) return "Dữ liệu không hợp lệ";
    if (status === 401) return "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại";
    if (status === 403) return "Bạn không có quyền thực hiện thao tác này";
    if (status === 404) return "Không tìm thấy dữ liệu yêu cầu";
    if (status >= 500) return "Lỗi hệ thống, vui lòng thử lại sau";
  }

  // Lỗi request không gửi được
  if (error.request) {
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.";
  }

  // Lỗi lập trình / runtime
  if (error.message) return error.message;

  return "Đã xảy ra lỗi không xác định";
}
