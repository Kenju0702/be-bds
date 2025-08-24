import householdService, { createHousehold } from '../services/householdService2.js';

// export async function createHousehold(req, res) {
//   try {
//     console.log("🔍 Request body:", req.body);
//     console.log("🔍 Request files:", req.files);
//     console.log("📌 Headers:", req.headers["content-type"]);

//     const {
//       maHoDan,
//       hoTenChuSuDung,
//       diaChiThuongTru,
//       soDienThoaiLienLac,
//       diaChiGiaiToa,
//       soThua,
//       soTo,
//       phuong,
//       quan,
//       tongTien,
//       tongTienBangChu,
//       thongBaoThuHoiDat,
//       quyetDinhPheDuyet,
//       phuongAnBTHTTDC,
//       nhanTienBoiThuongHoTro,
//       banGiaoMatBang,
//     } = req.body;

//     // Validate cơ bản
//     if (!maHoDan || !hoTenChuSuDung) {
//       return res.status(400).json({
//         success: false,
//         message: "Mã hộ dân và họ tên chủ sử dụng là bắt buộc",
//       });
//     }

//     // Chuyển các nested object từ string sang object nếu cần
//     const parseJSON = (field) => {
//       if (!field) return null;
//       try {
//         return typeof field === "string" ? JSON.parse(field) : field;
//       } catch (err) {
//         return null;
//       }
//     };

//     const householdData = {
//       maHoDan,
//       hoTenChuSuDung,
//       diaChiThuongTru,
//       soDienThoaiLienLac,
//       diaChiGiaiToa,
//       soThua,
//       soTo,
//       phuong,
//       quan,
//       tongTien,
//       tongTienBangChu,
//       thongBaoThuHoiDat: parseJSON(thongBaoThuHoiDat),
//       quyetDinhPheDuyet: parseJSON(quyetDinhPheDuyet),
//       phuongAnBTHTTDC: parseJSON(phuongAnBTHTTDC),
//       nhanTienBoiThuongHoTro: parseJSON(nhanTienBoiThuongHoTro),
//       banGiaoMatBang: parseJSON(banGiaoMatBang),
//     };

//     // Gọi service
//     const createdHousehold = await householdService.createHousehold(
//       householdData,
//       req.files
//     );

//     res.status(201).json({
//       success: true,
//       message: "Thêm hộ dân thành công",
//       data: createdHousehold,
//     });
//   } catch (error) {
//     console.error("❌ Error in createHousehold:", error);
//     res.status(500).json({
//       success: false,
//       message: "Lỗi server khi tạo hộ dân",
//       error: error.message,
//     });
//   }
// }


// GET all households


export async function createHouseholdController(req, res) {
  try {
    // Lấy body và files
    const data = req.body;
    const files = req.files || {}; // multer upload multiple

    // Validate cơ bản
    if (!data.maHoDan || !data.hoTenChuSuDung) {
      return res.status(400).json({
        success: false,
        message: "Mã hộ dân và họ tên chủ sử dụng là bắt buộc",
      });
    }

    const createdHousehold = await householdService.createHousehold(data, files);

    res.status(201).json({
      success: true,
      message: "Thêm hộ dân thành công",
      data: createdHousehold,
    });
  } catch (error) {
    console.error("❌ Error createHouseholdController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tạo hộ dân",
      error: error.message,
    });
  }
}

// UPDATE household
export async function updateHousehold(req, res) {
  try {
    const { id } = req.params;
    const household = await householdService.getHouseholdById(id);

    if (!household) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hộ dân'
      });
    }

    // Prepare update data from request body
    const updateData = {
      maHoDan: req.body.maHoDan || household.maHoDan,
      hoTenChuSuDung: req.body.hoTenChuSuDung || household.hoTenChuSuDung,
      diaChiThuongTru: req.body.diaChiThuongTru || household.diaChiThuongTru,
      soDienThoaiLienLac: req.body.soDienThoaiLienLac || household.soDienThoaiLienLac,
      diaChiGiaiToa: req.body.diaChiGiaiToa || household.diaChiGiaiToa,
      soThua: req.body.soThua || household.soThua,
      soTo: req.body.soTo || household.soTo,
      phuong: req.body.phuong || household.phuong,
      quan: req.body.quan || household.quan,
      tongSoTienBoiThuongHoTro: req.body.tongSoTienBoiThuongHoTro || household.tongSoTienBoiThuongHoTro,
      bangChu: req.body.bangChu || household.bangChu
    };

    // Handle file uploads
    const fileFields = ['thongBaoThuHoiDat', 'quyetDinhPheDuyet', 'phuongAnBTHTTDC', 'daNhanTienBoiThuong', 'daBanGiaoMatBang'];

    for (const field of fileFields) {
      if (req.files && req.files[field] && req.files[field][0]) {
        try {
          // Delete old file if exists
          if (household[field]?.path) {
            await householdService.deleteFileFromStorage(household[field].path);
          }

          // Upload new file
          const uploadResult = await householdService.uploadFileToStorage(
            req.files[field][0],
            field,
            id
          );
          updateData[field] = uploadResult;
        } catch (uploadError) {
          console.error(`❌ Error uploading ${field}:`, uploadError);
        }
      }
    }

    await householdService.updateHousehold(id, updateData);

    // Get updated data to return
    const updatedHousehold = await householdService.getHouseholdById(id);

    res.json({
      success: true,
      message: 'Cập nhật hộ dân thành công',
      data: updatedHousehold
    });
  } catch (error) {
    console.error('❌ Error updating household:', error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật hộ dân",
      error: error.message
    });
  }
}

// DELETE household
export async function deleteHousehold(req, res) {
  try {
    const { id } = req.params;
    const household = await householdService.getHouseholdById(id);

    if (!household) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hộ dân'
      });
    }

    // Delete all related files
    const fileFields = ['thongBaoThuHoiDat', 'quyetDinhPheDuyet', 'phuongAnBTHTTDC', 'daNhanTienBoiThuong', 'daBanGiaoMatBang'];

    for (const field of fileFields) {
      if (household[field]?.path) {
        try {
          await householdService.deleteFileFromStorage(household[field].path);
        } catch (deleteError) {
          console.error(`❌ Error deleting file ${field}:`, deleteError);
        }
      }
    }

    await householdService.deleteHousehold(id);

    res.json({
      success: true,
      message: 'Xóa hộ dân thành công'
    });
  } catch (error) {
    console.error('❌ Error deleting household:', error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa hộ dân",
      error: error.message
    });
  }
}

// DELETE specific file
export async function deleteFile(req, res) {
  try {
    const { id, fieldName } = req.params;
    const household = await householdService.getHouseholdById(id);

    if (!household) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hộ dân'
      });
    }

    if (!household[fieldName]?.path) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy file'
      });
    }

    await householdService.deleteFileFromStorage(household[fieldName].path);

    const updateData = {
      [fieldName]: null
    };
    await householdService.updateHousehold(id, updateData);

    res.json({
      success: true,
      message: 'Xóa file thành công'
    });
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa file",
      error: error.message
    });
  }
}

export default {
  createHousehold,
  //getHouseholds,
  updateHousehold,
  deleteHousehold,
  deleteFile
};