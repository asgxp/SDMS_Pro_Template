import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CTimePicker } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { format, parse } from 'date-fns';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [loadId, setLoadId] = useState('');
  const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState(null);
  const [fuel, setFuel] = useState('');
  //const [fuelOptions, setFuelOptions] = useState([]);
  const [selectedFuel, setSelectedFuel] = useState(null);
  const [supplier, setSupplier] = useState('');
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [volume, setVolume] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('')
  const [volStart, setVolStart] = useState('')
  const [volEnd, setVolEnd] = useState('')
  const [actualVol, setActualVol] = useState('');
  const [diff, setDiff] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [filteredItems, setFilteredItems] = useState([]);

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)

  }, [ApiBranch])

  // Function to handle branch change and fetch associated tanks and suppliers
  const handleBranchChange = async (branch) => {
    setSelectedBranch(branch);
    setSelectedTank(null);
    setSelectedFuel(null);
    setSelectedSupplier(null);
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const tankRes = await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const supplierRes = await axiosInstance.get("/api/Supplier/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const filteredTank = tankRes.data.data.filter(tank => tank.Branch_Code === branch.value);

      // map dropdown
      const tankOptions = filteredTank.map(tank => ({
        label: tank.Name,
        value: tank.Code,
        FuelGrade_Code: tank.FuelGrade_Code,
        FuelGrade_Name: tank.FuelGrade_Name,
      }));

      const allSuppliers = supplierRes.data.data;

      const filteredSupplier = allSuppliers.filter(supplier =>
        supplier.Branch_Code === branch.value || supplier.Branch_Code === 'ALL'
      );

      const supplierOptions = filteredSupplier.map(supplier => ({
        label: supplier.Name,
        value: supplier.Code
      }))

      setTankOptions(tankOptions);
      setSupplierOptions(supplierOptions);
    } catch (error) {
      console.error("Error loading tanks or suppliers:", error);
    }
  };

  // Function to handle tank change
  const handleTankChange = (e) => {
    const selectedTankCode = e.target.value;
    const selected = tankOptions.find(t => t.value === selectedTankCode);

    if (selected) {
      setSelectedTank(selected);
      setSelectedFuel({
        label: selected.FuelGrade_Name,
        value: selected.FuelGrade_Code,
      });
    } else {
      setSelectedTank(null);
      setSelectedFuel(null);
    }
  };

  // Function to handle delete operation
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/ReceivingOil/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.id !== userToDelete);

          // Calculate total pages
          const totalItems = updatedUsers.length;
          const totalPages = Math.ceil(totalItems / itemsPerPage);

          // Adjust current page if it exceeds total pages
          if (currentPage > totalPages) {
            setCurrentPage((prev) => Math.max(prev - 1, 1));
          }

          return updatedUsers;
        });

        closeDeleteModal();
        Swal.fire({
          icon: "success",
          title: t("Data deleted successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting fuelloading:", error);
        alert(error?.response?.data?.Error?.message || t("An error occurred while deleting the information")); //
      }
    }
  };

  // Effect hook to calculate actual volume and difference
  useEffect(() => {
    if (volStart && volEnd && !isNaN(volStart) && !isNaN(volEnd)) {
      const calculatedActualVol = parseFloat(volEnd) - parseFloat(volStart);
      setActualVol(calculatedActualVol.toFixed(2)); // Calculate actual_vol and format to 2 decimal places

      if (volume && !isNaN(volume)) {
        const calculatedDiff = calculatedActualVol - parseFloat(volume);
        setDiff(calculatedDiff.toFixed(2)); // Calculate diff and update value
      } else {
        setDiff('');
      }
    } else {
      setActualVol('');
      setDiff('');
    }
  }, [volStart, volEnd, volume]);

  // Function to handle edit submission
  const handleEdit = async () => {
    if (!selectedBranch) {
      alert(t("Please select a branch."));
      return;
    }
    if (!selectedTank) {
      alert(t("Please select a tank."));
      return;
    }
    // if (!selectedSupplier || !selectedSupplier.value || !selectedSupplier.value.trim()) {
    //   alert("Please select a supplier.");
    //   return;
    // }
    if (volume === '' || volume === null) {
      alert(t("Please enter the fuel volume."));
      return;
    }
    if (isNaN(volume)) {
      alert(t("Please enter the fuel volume in numbers only."));
      return;
    }
    // if (price === '' || price === null) {
    //   alert("Please enter the fuel price.");
    //   return;
    // }
    // if (isNaN(price)) {
    //   alert("Please enter the fuel price in numbers only.");
    //   return;
    // }
    if (!dateStart || !dateEnd) {
      alert(t("Please select a date range."));
      return;
    }
    const formatDateForApi = (date) => {
      if (!date) return null;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const min = String(date.getMinutes()).padStart(2, '0');
      const sec = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
    };
    const tankObj = tankOptions.find(t => t.value === selectedTank?.value); // Ensure selectedTank is an object or has .value
    console.log("อัพเดทขอมูล:", {
      Supplier_Code: selectedSupplier?.value,
      FuelGrade_Code: tankObj?.FuelGrade_Code,
      TimeStart: new Date(dateStart).toISOString(),
      TimeEnd: new Date(dateEnd).toISOString(),
      VolumeStart: volStart ?? null,
      VolumeEnd: volEnd ?? null,
      Volume: volume,
      Price: price,
      RefuelingVolume: actualVol,
      DiffVolume: diff,
      Description: description,
    })
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/ReceivingOil/${userToEdit.id}`,
        {
          Supplier_Code: selectedSupplier?.value,
          FuelGrade_Code: tankObj?.FuelGrade_Code,
          TimeStart: new Date(dateStart).toISOString(),
          TimeEnd: new Date(dateEnd).toISOString(),
          VolumeStart: volStart ?? null,
          VolumeEnd: volEnd ?? null,
          Volume: volume,
          Price: price,
          RefuelingVolume: actualVol,
          DiffVolume: diff,
          Description: description,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.id === userToEdit.id
          ? {
            ...user,
            id: updatedItem.id,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || '',
            Tank_Code: updatedItem.Tank_Code,
            Tank_Name: tankOptions.find(tank => tank.value === updatedItem.Tank_Code)?.label || '',
            Supplier_Code: updatedItem.Supplier_Code,
            Supplier_Name: supplierOptions.find(sup => sup.value === updatedItem.Supplier_Code)?.label || '',
            FuelGrade_Code: updatedItem.FuelGrade_Code,
            FuelGrade_Name: selectedFuel?.label || '',
            // VolumeStart: updatedItem.VolumeStart ?? null,
            // VolumeEnd: updatedItem.VolumeEnd ?? null,
            VolumeStart: volStart ?? updatedItem.VolumeStart ?? null,
            VolumeEnd: volEnd ?? updatedItem.VolumeEnd ?? null,
            TimeStart: updatedItem.TimeStart,
            TimeEnd: updatedItem.TimeEnd,
            Volume: updatedItem.Volume ?? null,
            Price: updatedItem.Price ?? null,
            Description: updatedItem.Description ?? '',
            RefuelingVolume: updatedItem.RefuelingVolume ?? null,
            DiffVolume: updatedItem.DiffVolume ?? null,
          }
          : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
      Swal.fire({
        icon: "success",
        title: t("Data updated successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Error updating fuelloading:", error);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  // Function to parse API date-time string
  const parseApiDateTime = (str) => {
    if (!str) return null;
    return parse(str, 'yyyy-MM-dd HH:mm:ss', new Date()); // Adjust format as per your API output
  };

  // New function to format date-time for API call
  const formatDateTimeForApi = (date) => {
    if (!(date instanceof Date)) date = new Date(date);
    return date.toISOString(); // ส่งแบบ Z
  };

  // Function to fetch a single volume at a specific time
  // const fetchVolumeAtTime = async (branchCode, tankCode, time, setVolumeCallback) => {
  //   console.log("🟡 FETCH START:", { branchCode, tankCode, time });

  //   if (!branchCode || !tankCode || !time) {
  //     console.log("❌ Missing params:", { branchCode, tankCode, time });
  //     setVolumeCallback(-9999);
  //     return;
  //   }

  //   const formattedTime = formatDateTimeForApi(time);
  //   console.log("🟡 Sending request to /api/Probe/page with:", {
  //     Branch_Code: branchCode,
  //     Tank_Code: tankCode,
  //     Time: formattedTime,
  //   });

  //   try {
  //     const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
  //     const response = await axiosInstance.get(`/api/Probe/page`, {
  //       params: {
  //         Branch_Code: branchCode,
  //         Tank_Code: tankCode,
  //         Time: formattedTime,
  //         ReceivingOil: 'Y'
  //       },
  //       headers: { Authorization: `Bearer ${token}` },
  //       withCredentials: true,
  //     });

  //     const data = response.data?.data;
  //     console.log("🟢 API response:", data);

  //     const volume = data?.[0]?.OilL;

  //     if (volume !== undefined && volume !== null) {
  //       console.log("✅ Got volume:", volume);
  //       setVolumeCallback(volume);
  //     } else {
  //       console.log("⚠️ No OilL found");
  //       setVolumeCallback(-9999);
  //     }
  //   } catch (error) {
  //     console.error("🔥 fetchVolumeAtTime error:", error);
  //     setVolumeCallback(-9999);
  //   }
  // };

  const fetchVolumeAtTime = async (branchCode, tankCode, time, setVolumeCallback) => {
    console.log("🟡 FETCH START:", { branchCode, tankCode, time });

    if (!branchCode || !tankCode || !time) {
      console.log("❌ Missing params:", { branchCode, tankCode, time });
      setVolumeCallback(-9999);
      return;
    }

    // แปลงเวลาเป็น ISO string (Z)
    const formattedTime = formatDateTimeForApi(time);
    console.log("🟡 Sending request to /api/Probe/page with:", {
      Branch_Code: branchCode,
      Tank_Code: tankCode,
      Time: formattedTime,
    });

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.get(`/api/Probe/page`, {
        params: {
          Branch_Code: branchCode,
          Tank_Code: tankCode,
          Time: formattedTime,
          ReceivingOil: 'Y'
        },
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const data = response.data?.data;
      console.log("🟢 API response:", data);

      const volume = data?.[0]?.OilL;

      if (volume !== undefined && volume !== null) {
        console.log("✅ Got volume:", volume);
        setVolumeCallback(volume);
      } else {
        console.log("⚠️ No OilL found");
        setVolumeCallback(-9999);
      }
    } catch (error) {
      console.error("🔥 fetchVolumeAtTime error:", error);
      setVolumeCallback(-9999);
    }
  };



  // Function to fetch both start and end volumes
  const fetchBothVolumes = async (branchCode, tankCode, dateStart, dateEnd) => {
    let startVol = null;
    let endVol = null;

    await Promise.all([
      fetchVolumeAtTime(branchCode, tankCode, dateStart, (v) => (startVol = v)),
      fetchVolumeAtTime(branchCode, tankCode, dateEnd, (v) => (endVol = v)),
    ]);

    if (startVol === -9999 && endVol === -9999) {
      // ถ้าไม่เจอทั้งคู่
      setVolStart(-9999);
      setVolEnd(-9999);
    } else {
      // ตั้งค่าทีละฝั่ง
      if (startVol !== -9999) setVolStart(startVol);
      if (endVol !== -9999) setVolEnd(endVol);
    }
  };

  const openEditModal = async (targetUser) => {
    const permission = user?.LEVEL?.VIPT_ReceivingOil || '----';

    if (!permission.includes('E')) {
      alert(t("You do not have permission to edit this information"));
      return;
    }

    setUserToEdit(targetUser);
    setLoadId(targetUser.id);

    // 1. Set the branch first
    const initialBranch = branchOptions.find(b => b.value === targetUser.Branch_Code);
    setSelectedBranch(initialBranch || null);

    // 2. Fetch tanks and suppliers for the selected branch
    if (initialBranch) {
      await handleBranchChange(initialBranch);
    }

    // 3. Match tank and supplier
    const matchedTank = (await axiosInstance.get("/api/Tank/page", {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
      withCredentials: true,
    })).data.data
      .filter(tank => tank.Branch_Code === targetUser.Branch_Code)
      .map(tank => ({
        label: tank.Name,
        value: tank.Code,
        FuelGrade_Code: tank.FuelGrade_Code,
        FuelGrade_Name: tank.FuelGrade_Name,
      }))
      .find(t => t.value === targetUser.Tank_Code);
    setSelectedTank(matchedTank || null);

    const matchedSupplier = (await axiosInstance.get("/api/Supplier/page", {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
      withCredentials: true,
    })).data.data
      .filter(supplier => supplier.Branch_Code === targetUser.Branch_Code || supplier.Branch_Code === 'ALL')
      .map(supplier => ({
        label: supplier.Name,
        value: supplier.Code
      }))
      .find(s => s.value === targetUser.Supplier_Code);
    setSelectedSupplier(matchedSupplier || null);

    // Set fuel based on matched tank
    if (matchedTank) {
      setSelectedFuel({
        label: matchedTank.FuelGrade_Name,
        value: matchedTank.FuelGrade_Code,
      });
    } else {
      setSelectedFuel(null);
    }

    // Parse dates
    const initialDateStart = targetUser.TimeStart ? parseApiDateTime(targetUser.TimeStart) : null;
    const initialDateEnd = targetUser.TimeEnd ? parseApiDateTime(targetUser.TimeEnd) : null;
    setDateStart(initialDateStart);
    setDateEnd(initialDateEnd);
    setIsEditing(true);

    // setVolStart(targetUser.VolumeStart);
    // setVolEnd(targetUser.VolumeEnd);
    console.log("If Check: 1", initialBranch?.value, "2", matchedTank?.value, "3", initialDateStart, "4", initialDateEnd);
    if (initialBranch?.value && matchedTank?.value && initialDateStart && initialDateEnd) {
      await fetchBothVolumes(initialBranch.value, matchedTank.value, initialDateStart, initialDateEnd);
    } else {
      setVolStart(-9999);
      setVolEnd(-9999);
    }

    // **Fetch volumes regardless of missing data**
    // fetchBothVolumes(
    //   initialBranch?.value ?? null,
    //   matchedTank?.value ?? null,
    //   initialDateStart ?? null,
    //   initialDateEnd ?? null
    // );

    // Set other fields
    setVolume(targetUser.Volume != null ? String(targetUser.Volume) : '');
    setPrice(targetUser.Price != null ? String(targetUser.Price) : '');
    setDescription(targetUser.Description ?? '');

    if (initialBranch?.value && matchedTank?.value && initialDateStart && initialDateEnd) {
      await fetchBothVolumes(initialBranch.value, matchedTank.value, initialDateStart, initialDateEnd);
    }


    setEditModalOpen(true);
    //console.log("Edit modal opened for user:", targetUser.VolumeStart, targetUser.VolumeEnd);
  };

  useEffect(() => {
    console.log("✅ Updated volStart:", volStart, "volEnd:", volEnd);
  }, [volStart, volEnd]);

  // const openEditModal = async (targetUser) => {
  //   const permission = user?.LEVEL?.VIPT_ReceivingOil || '----';

  //   if (permission.includes('E')) {
  //     setUserToEdit(targetUser);
  //     setLoadId(targetUser.id);

  //     // 1. Set the branch first
  //     const initialBranch = branchOptions.find(b => b.value === targetUser.Branch_Code);
  //     setSelectedBranch(initialBranch || null);

  //     // 2. IMPORTANT: Call handleBranchChange to fetch relevant tanks and suppliers for the selected branch
  //     // This needs to happen after setSelectedBranch so that handleBranchChange can use the correct branch value
  //     if (initialBranch) {
  //       await handleBranchChange(initialBranch); // Await this call to ensure options are loaded
  //     }

  //     // 3. Now that tankOptions and supplierOptions are updated, find the matched tank and supplier
  //     // Re-fetch the options from state after handleBranchChange has potentially updated them
  //     const matchedTank = (await axiosInstance.get("/api/Tank/page", {
  //       headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
  //       withCredentials: true,
  //     })).data.data.filter(tank => tank.Branch_Code === targetUser.Branch_Code)
  //       .map(tank => ({
  //         label: tank.Name,
  //         value: tank.Code,
  //         FuelGrade_Code: tank.FuelGrade_Code,
  //         FuelGrade_Name: tank.FuelGrade_Name,
  //       }))
  //       .find(t => t.value === targetUser.Tank_Code);
  //     setSelectedTank(matchedTank || null);

  //     const matchedSupplier = (await axiosInstance.get("/api/Supplier/page", {
  //       headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
  //       withCredentials: true,
  //     })).data.data.filter(supplier =>
  //       supplier.Branch_Code === targetUser.Branch_Code || supplier.Branch_Code === 'ALL'
  //     ).map(supplier => ({
  //       label: supplier.Name,
  //       value: supplier.Code
  //     })).find(s => s.value === targetUser.Supplier_Code);

  //     setSelectedSupplier(matchedSupplier || null);

  //     // Now set the fuel based on the matched tank's FuelGrade
  //     if (matchedTank) {
  //       setSelectedFuel({
  //         label: matchedTank.FuelGrade_Name,
  //         value: matchedTank.FuelGrade_Code,
  //       });
  //     } else {
  //       setSelectedFuel(null);
  //     }

  //     const initialDateStart = targetUser.TimeStart ? parseApiDateTime(targetUser.TimeStart) : null;
  //     const initialDateEnd = targetUser.TimeEnd ? parseApiDateTime(targetUser.TimeEnd) : null;

  //     setDateStart(initialDateStart);
  //     setDateEnd(initialDateEnd);

  //     // Immediately fetch volumes when opening the modal with initial data
  //     if (initialBranch?.value && matchedTank?.value && initialDateStart && initialDateEnd) {
  //       fetchBothVolumes(initialBranch.value, matchedTank.value, initialDateStart, initialDateEnd);
  //     } else {
  //       // If any initial data is missing, set volumes to -9999
  //       setVolStart(-9999);
  //       setVolEnd(-9999);
  //     }

  //     setVolume(targetUser.Volume != null ? String(targetUser.Volume) : '');
  //     setPrice(targetUser.Price != null ? String(targetUser.Price) : '');
  //     setDescription(targetUser.Description ?? '');
  //     // No need to set volStart, volEnd, actualVol, diff here directly from targetUser
  //     // as they will be calculated by the useEffect or fetched by fetchBothVolumes
  //     setEditModalOpen(true);
  //   } else {
  //     alert("You do not have permission to edit this information");
  //   }
  // };

  // Effect hook to fetch volumes when date range, branch, or tank changes in edit modal

  useEffect(() => {
    if (selectedBranch?.value && selectedTank?.value && dateStart && dateEnd) {
      fetchBothVolumes(selectedBranch.value, selectedTank.value, dateStart, dateEnd);
    }
  }, [selectedBranch, selectedTank, dateStart, dateEnd]);

  // useEffect(() => {
  //   if (
  //     editModalOpen &&
  //     // !isEditing &&  //  อย่ารัน fetch ตอนอยู่ในโหมด Edit
  //     selectedBranch?.value &&
  //     selectedTank?.value &&
  //     dateStart &&
  //     dateEnd
  //   ) {
  //     fetchBothVolumes(selectedBranch.value, selectedTank.value, dateStart, dateEnd);
  //   }
  // }, [dateStart, dateEnd, selectedBranch, selectedTank, editModalOpen])


  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_ReceivingOil?.includes('D')) {
      setUserToDelete(id);
      setDeleteModalOpen(true);
    } else {
      alert(t("You do not have permission to delete information."));
    }
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setIsEditing(false);
    setUserToEdit(null);
    // Reset all states related to the edit form
    setLoadId('');
    setSelectedBranch(null);
    setSelectedTank(null);
    setSelectedFuel(null);
    setSelectedSupplier(null);
    setDateStart('');
    setDateEnd('');
    setVolume('');
    setPrice('');
    setDescription('');
    setVolStart('');
    setVolEnd('');
    setActualVol('');
    setDiff('');
    setTankOptions([]); // Clear tank options
    setSupplierOptions([]); // Clear supplier options
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'Tank_Name', label: t('TANK'), _style: { width: '200px' } },
          { key: 'Supplier_Name', label: t('SUPPLIER'), _style: { width: 'auto' } },
          { key: 'Description', label: t('DESCRIPTION'), _style: { width: 'auto', minWidth: '130px' } },
          { key: 'TimeStart', label: t('DATE START'), _style: { width: '170px' } },
          { key: 'TimeEnd', label: t('DATE END'), _style: { width: '170px' } },
          { key: 'VolumeStart', label: t('VOL START(L)'), _style: { width: '110px' } },
          { key: 'VolumeEnd', label: t('VOL END(L)'), _style: { width: '90px' } },
          { key: 'RefuelingVolume', label: t('ACTUAL VOL (L)'), _style: { width: '95px' } },
          { key: 'Volume', label: t('ORDER VOL (L)'), _style: { width: '95px' } },
          { key: 'DiffVolume', label: t('DIFF (L)'), _style: { width: '100px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
        columnFilter
        columnSorter
        sorterValue={{ column: 'TimeEnd', state: 'desc' }}
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          select: (item) => (
            <td>
            </td>
          ),
          RefuelingVolume: (item) => {
            const start = parseFloat(item.VolumeStart) || 0;
            const end = parseFloat(item.VolumeEnd) || 0;
            const actual = end - start;
            return (
              <td>
                {formatNumber(Math.abs(actual))}
              </td>
            );
          },
          VolumeStart: (item) => <td>{formatNumber(item.VolumeStart)}</td>,
          VolumeEnd: (item) => <td>{formatNumber(item.VolumeEnd)}</td>,
          Volume: (item) => <td>{formatNumber(item.Volume)}</td>,
          DiffVolume: (item) => {
            const start = parseFloat(item.VolumeStart) || 0;
            const end = parseFloat(item.VolumeEnd) || 0;
            const volume = parseFloat(item.Volume) || 0;
            const actual = end - start;
            const diff = actual - volume;
            return (
              <td style={{ color: diff >= 0 ? 'green' : 'red' }}>
                {formatNumber(Math.abs(diff))}
              </td>
            )
          },
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT FUEL_LOADING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect
                style={{ width: '200px' }}
                value={selectedBranch?.value || ''}
                onChange={(e) => {
                  const selectedBranch = branchOptions.find(opt => opt.value === e.target.value);
                  if (selectedBranch) {
                    handleBranchChange(selectedBranch); // ดึง dispenser ตาม CTL
                  }
                }}
                disabled={true}
              >
                <option value="" disabled>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>{branch.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '68px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK :')}</CFormLabel>
              <CFormSelect value={selectedTank?.value || ''} onChange={handleTankChange} style={{ width: '278px', marginLeft: '0px' }} disabled={true} placeholder={t('Select Tank')}>
                <option value="" disabled={true}>{t('Select Tank')}</option>
                {tankOptions.map((tank) => (
                  <option key={tank.value} value={tank.value}>
                    {tank.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('SUPPLIER :')}</CFormLabel>
              <CFormSelect
                value={selectedSupplier?.value || ''}
                onChange={(e) => {
                  const supplier = supplierOptions.find(opt => opt.value === e.target.value);
                  setSelectedSupplier(supplier || null);
                }}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled>{t('Select Supplier')}</option>
                {supplierOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '85px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL :')}</CFormLabel>
              <CFormInput
                placeholder={t('Fuel from selected tank')}
                disabled={true}
                style={{ width: '278px', marginLeft: "0px" }}
                value={selectedFuel?.label || ''}

              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('ORDER_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder={t("Enter fuel volume")} />
              <CFormLabel style={{ width: '167px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PRICE (BAHT) :')}</CFormLabel>
              <CFormInput type="text" value={price ?? ''} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }} placeholder={t("Enter fuel price")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
              <CDateRangePicker
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('VOL_START (L) :')}</CFormLabel>
              <CFormInput type="text" value={volStart < 0 ? 'N/A' : formatNumber(volStart)} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Starting fuel volume")} disabled={true} /> {/*faLessThanEqual*/}
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('VOL_END (L) :')}</CFormLabel>
              <CFormInput type="text" value={volEnd < 0 ? 'N/A' : formatNumber(volEnd)} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder={t("Ending fuel volume")} disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('LOADED_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(actualVol)} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder={t("Actual fuel volume")} disabled={true} />
              <CFormLabel style={{ width: '117px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DIFF_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(diff)} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder={t("Lost fuel volume")} disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea value={description ?? ''} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter remarks")} />
            </div>

          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE LOADING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>{t('Are you sure you want to remove this record?')}</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9', color: '#dc3545' }}>
            <CIcon icon={cilX} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={handleDelete}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CCardBody>
  );
};

export default SmartTableSelectableExample;

/*import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CTimePicker } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { format, parse } from 'date-fns';
import { useSelector } from 'react-redux';


const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [loadId, setLoadId] = useState('');
  const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState(null);
  const [fuel, setFuel] = useState('');
  //const [fuelOptions, setFuelOptions] = useState([]);
  const [selectedFuel, setSelectedFuel] = useState(null);
  const [supplier, setSupplier] = useState('');
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [volume, setVolume] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('')
  const [volStart, setVolStart] = useState('')
  const [volEnd, setVolEnd] = useState('')
  const [actualVol, setActualVol] = useState('');
  const [diff, setDiff] = useState('');

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)

  }, [ApiBranch])
  const handleBranchChange = async (branch) => {
    setSelectedBranch(branch);
    setSelectedTank(null);
    setSelectedFuel(null);
    setSelectedSupplier(null);
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const tankRes = await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const supplierRes = await axiosInstance.get("/api/Supplier/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const filteredTank = tankRes.data.data.filter(tank => tank.Branch_Code === branch.value);

      // map dropdown
      const tankOptions = filteredTank.map(tank => ({
        label: tank.Name,
        value: tank.Code,
        FuelGrade_Code: tank.FuelGrade_Code,
        FuelGrade_Name: tank.FuelGrade_Name,
      }));

      const allSuppliers = supplierRes.data.data;

      const filteredSupplier = allSuppliers.filter(supplier =>
        supplier.Branch_Code === branch.value || supplier.Branch_Code === 'ALL'
      );

      const supplierOptions = filteredSupplier.map(supplier => ({
        label: supplier.Name,
        value: supplier.Code
      }))

      setTankOptions(tankOptions);
      setSupplierOptions(supplierOptions);
    } catch (error) {
      console.error("Error loading tanks or suppliers:", error);
    }
  };

  const handleTankChange = (e) => {
    const selectedTankCode = e.target.value;
    const selected = tankOptions.find(t => t.value === selectedTankCode);

    if (selected) {
      setSelectedTank(selected);
      setSelectedFuel({
        label: selected.FuelGrade_Name,
        value: selected.FuelGrade_Code,
      });
    } else {
      setSelectedTank(null);
      setSelectedFuel(null);
    }
  };



  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
        //const controllerCode = usersData.find(u => u.Code === userToDelete)?.CTL_Code;

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/ReceivingOil/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.id !== userToDelete);

          // คำนวณจำนวนหน้าทั้งหมด
          const totalItems = updatedUsers.length;
          const totalPages = Math.ceil(totalItems / itemsPerPage);

          // ตรวจสอบว่าหน้าปัจจุบันเกินจำนวนหน้าที่ควรมีไหม
          if (currentPage > totalPages) {
            setCurrentPage((prev) => Math.max(prev - 1, 1)); // ย้อนกลับทีละหน้า ถ้ามี
          }

          return updatedUsers;
        });

        closeDeleteModal();

      } catch (error) {
        console.error("Error deleting fuelloading:", error);
        alert(error?.response?.data?.Error?.message || "An error occurred while deleting the information");
      }
    }
  };

  //const formatDateTime = (date) => {
  //  if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

  //  const year = date.getFullYear();
  //  const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
  //  const day = String(date.getDate()).padStart(2, '0');
  //  const hours = String(date.getHours()).padStart(2, '0');
  //  const minutes = String(date.getMinutes()).padStart(2, '0');
  //  const seconds = String(date.getSeconds()).padStart(2, '0');

  //  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
  //};

  useEffect(() => {
    if (volStart && volEnd && !isNaN(volStart) && !isNaN(volEnd)) {
      const calculatedActualVol = parseFloat(volEnd) - parseFloat(volStart);
      setActualVol(calculatedActualVol.toFixed(2)); // คำนวณ actual_vol และปรับเป็นทศนิยม 2 ตำแหน่ง

      if (volume && !isNaN(volume)) {
        const calculatedDiff = parseFloat(volume) - calculatedActualVol;
        setDiff(calculatedDiff.toFixed(2)); // คำนวณ diff แล้วอัปเดตค่า
      } else {
        setDiff('');
      }
    } else {
      setActualVol('');
      setDiff('');
    }
  }, [volStart, volEnd, volume]);

  const handleEdit = async () => {

    // if (!selectedTank || !selectedTank.trim()) {
    //   alert("กรุณาSelect Tank");
    //   return;
    // }
    // if (!selectedSupplier.trim()) {
    //   alert("กรุณาเลือก Supplier");
    //   return;
    // }
    // if (volume === '' || volume === null) {
    //   alert("กรุณากรอกปริมาณน้ำมันที่ลง");
    //   return;
    // }
    // if (isNaN(volume)) {
    //   alert("กรุณากรอกปริมาณน้ำมันเป็นตัวเลข");
    //   return;
    // }
    // if (price === '' || price === null) {
    //   alert("กรุณากรอกราคาน้ำมัน");
    //   return;
    // }
    // if (isNaN(price)) {
    //   alert("กรุณากรอกราคาน้ำมันเป็นตัวเลข");
    //   return;
    // }

    const formatDateForApi = (date) => {
      if (!date) return null;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const min = String(date.getMinutes()).padStart(2, '0');
      const sec = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
    };
    const tankObj = tankOptions.find(t => t.value === selectedTank);
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/ReceivingOil/${userToEdit.id}`,
        {
          //id: loadId,
          //Branch_Code: selectedBranch?.value,
          //Tank_Code: selectedTank,
          Supplier_Code: selectedSupplier?.value,
          FuelGrade_Code: tankObj?.FuelGrade_Code,
          TimeStart: formatDateForApi(dateStart),
          TimeEnd: formatDateForApi(dateEnd),
          VolumeStart: volStart ?? null,
          VolumeEnd: volEnd ?? null,
          Volume: volume,
          Price: price,
          RefuelingVolume: actualVol,
          DiffVolume: diff,
          Description: description,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );
      console.log(userToEdit);
      //console.log("Raw WorkDate from API:", response.data.data.WorkDate);


      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.id === userToEdit.id
          ? {
            ...user,
            id: updatedItem.id,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || '',
            Tank_Code: updatedItem.Tank_Code,
            Tank_Name: tankOptions.find(tank => tank.value === updatedItem.Tank_Code)?.label || '',
            Supplier_Code: updatedItem.Supplier_Code,
            Supplier_Name: supplierOptions.find(sup => sup.value === updatedItem.Supplier_Code)?.label || '',
            FuelGrade_Code: updatedItem.FuelGrade_Code,
            FuelGrade_Name: selectedFuel?.label || '',
            VolumeStart: updatedItem.VolumeStart ?? null,
            VolumeEnd: updatedItem.VolumeEnd ?? null,
            TimeStart: updatedItem.TimeStart,
            TimeEnd: updatedItem.TimeEnd,
            Volume: updatedItem.Volume ?? null,
            Price: updatedItem.Price ?? null,
            Description: updatedItem.Description ?? '',
            RefuelingVolume: updatedItem.RefuelingVolume ?? null,
            DiffVolume: updatedItem.DiffVolume ?? null,
          }
          : user
      );

      setUsersData(updatedUsers);
      closeEditModal();
    } catch (error) {
      console.error("Error updating fuelloading:", error);
      console.log("userToEdit", userToEdit);
      alert("An error occurred while updating the information");
    }
  };

  const openEditModal = async (targetUser) => { // Make it async
    const permission = user?.LEVEL?.VIPT_ReceivingOil || '----';

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      const parseApiDateTime = (str) => {
        if (!str) return null;
        return new Date(str.replace(' ', 'T'));
      };
      setLoadId(targetUser.id);

      // 1. Set the branch first
      const initialBranch = branchOptions.find(b => b.value === targetUser.Branch_Code);
      setSelectedBranch(initialBranch || null);

      // 2. IMPORTANT: Call handleBranchChange to fetch relevant tanks and suppliers for the selected branch
      // This needs to happen after setSelectedBranch so that handleBranchChange can use the correct branch value
      if (initialBranch) {
        await handleBranchChange(initialBranch); // Await this call to ensure options are loaded
      }

      // 3. Now that tankOptions and supplierOptions are updated, find the matched tank and supplier
      // You might need to re-find them after handleBranchChange updates the options
      // Re-fetch the options from state after handleBranchChange has potentially updated them
      const updatedTankOptions = tankOptions; // or get from the state directly if handleBranchChange updates it immediately
      const updatedSupplierOptions = supplierOptions; // same for suppliers

      const matchedTank = (await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
        withCredentials: true,
      })).data.data.filter(tank => tank.Branch_Code === targetUser.Branch_Code)
        .map(tank => ({
          label: tank.Name,
          value: tank.Code,
          FuelGrade_Code: tank.FuelGrade_Code,
          FuelGrade_Name: tank.FuelGrade_Name,
        }))
        .find(t => t.value === targetUser.Tank_Code);
      setSelectedTank(matchedTank || null);

      const matchedSupplier = (await axiosInstance.get("/api/Supplier/page", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")?.replace(/"/g, '')}` },
        withCredentials: true,
      })).data.data.filter(supplier =>
        supplier.Branch_Code === targetUser.Branch_Code || supplier.Branch_Code === 'ALL'
      ).map(supplier => ({
        label: supplier.Name,
        value: supplier.Code
      })).find(s => s.value === targetUser.Supplier_Code);

      setSelectedSupplier(matchedSupplier || null);

      // Now set the fuel based on the matched tank's FuelGrade
      if (matchedTank) {
        setSelectedFuel({
          label: matchedTank.FuelGrade_Name,
          value: matchedTank.FuelGrade_Code,
        });
      } else {
        setSelectedFuel(null);
      }


      setDateStart(targetUser.TimeStart ? parseApiDateTime(targetUser.TimeStart) : null);
      setDateEnd(targetUser.TimeEnd ? parseApiDateTime(targetUser.TimeEnd) : null);
      setVolume(targetUser.Volume != null ? String(targetUser.Volume) : '');
      setPrice(targetUser.Price != null ? String(targetUser.Price) : '');
      setDescription(targetUser.Description ?? '');
      setVolStart(targetUser.VolumeStart ?? '');
      setVolEnd(targetUser.VolumeEnd ?? '');
      setActualVol(targetUser.RefuelingVolume ?? '');
      setDiff(targetUser.DiffVolume ?? '');
      setEditModalOpen(true);
    } else {
      alert("You do not have permission to edit this information");
    }
  };

  
    // useEffect(() => {
    //   const fetchVolumeAtTime = async (branchCode, tankCode, time, setVolumeCallback) => {
    //     if (!branchCode || !tankCode || !time) return;
  
    //     try {
    //       const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
    //       const response = await axiosInstance.get(`/api/JobFueling/Probe/path`, {
    //         params: {
    //           Branch_Code: branchCode,
    //           Tank_Code: tankCode,
    //           Time: time.toISOString(),
    //         },
    //         headers: {
    //           Authorization: `Bearer ${token}`,
    //         },
    //         withCredentials: true
    //       });
  
    //       const volume = response.data?.volume;
    //       if (volume !== undefined && volume !== null) {
    //         setVolumeCallback(volume);
    //       }
    //     } catch (error) {
    //       console.error("🔴 Error fetching volume at time:", error);
    //     }
    //   };
  
    //   if (selectedBranch?.value && selectedTank?.value && dateStart && dateEnd) {
    //     fetchVolumeAtTime(selectedBranch.value, selectedTank.value, dateStart, setVolStart);
    //     fetchVolumeAtTime(selectedBranch.value, selectedTank.value, dateEnd, setVolEnd);
    //   }
    // }, [selectedBranch, selectedTank, dateStart, dateEnd]);
  
  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_ReceivingOil?.includes('D')) {
      setUserToDelete(id);
      setDeleteModalOpen(true);
    } else {
      alert("You do not have permission to delete information.");
    }
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setUserToEdit(null);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'Branch_Name', label: 'BRANCH', _style: { width: 'auto' } },
          { key: 'Tank_Name', label: 'TANK', _style: { width: '200px' } },
          { key: 'Supplier_Name', label: 'SUPPLIER', _style: { width: 'auto' } },
          { key: 'Description', label: 'DESCRIPTION', _style: { width: 'auto', minWidth: '130px' } },
          { key: 'TimeStart', label: 'DATE START', _style: { width: '170px' } },
          { key: 'TimeEnd', label: 'DATE END', _style: { width: '170px' } },
          { key: 'VolumeStart', label: 'VOL START(L)', _style: { width: '110px' } },
          { key: 'VolumeEnd', label: 'VOL END(L)', _style: { width: '90px' } },
          { key: 'RefuelingVolume', label: 'ACTUAL VOL (L)', _style: { width: '95px' } },
          { key: 'Volume', label: 'ORDER VOL (L)', _style: { width: '95px' } },
          { key: 'DiffVolume', label: 'DIFF (L)', _style: { width: '100px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        columnFilter
        columnSorter
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          select: (item) => (
            <td>
            </td>
          ),
          RefuelingVolume: (item) => {
            const start = parseFloat(item.VolumeStart) || 0;
            const end = parseFloat(item.VolumeEnd) || 0;
            const actual = end - start;
            return (
              <td>
                {formatNumber(Math.abs(actual))}
              </td>
            );
          },
          VolumeStart: (item) => <td>{formatNumber(item.VolumeStart)}</td>,
          VolumeEnd: (item) => <td>{formatNumber(item.VolumeEnd)}</td>,
          Volume: (item) => <td>{formatNumber(item.Volume)}</td>,
          DiffVolume: (item) => {
            const start = parseFloat(item.VolumeStart) || 0;
            const end = parseFloat(item.VolumeEnd) || 0;
            const volume = parseFloat(item.Volume) || 0;
            const actual = end - start;
            const diff = actual - volume;
            return (
              <td style={{ color: diff >= 0 ? 'green' : 'red' }}>
                {formatNumber(Math.abs(diff))}
              </td>
            )
          },
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT FUEL_LOADING</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect
                style={{ width: '200px' }}
                value={selectedBranch?.value || ''}
                onChange={(e) => {
                  const selected = branchOptions.find(opt => opt.value === e.target.value);
                  if (selected) {
                    setSelectedBranch(selected); // สำคัญ: set state
                    handleBranchChange(selected); // ดึง tank/supplier
                  }
                }}
              >
                <option value="" disabled>เลือก Branch</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>{branch.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '68px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={selectedTank?.value || ''} onChange={handleTankChange} style={{ width: '278px', marginLeft: '0px' }} disabled={!selectedBranch} placeholder='Select Tank'>
                <option value="" disabled={true}>Select Tank</option>
                {tankOptions.map((tank) => (
                  <option key={tank.value} value={tank.value}>
                    {tank.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>SUPPLIER :</CFormLabel>
              <CFormSelect
                value={selectedSupplier?.value || ''}
                onChange={(e) => {
                  const supplier = supplierOptions.find(opt => opt.value === e.target.value);
                  setSelectedSupplier(supplier || null);
                }}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled>เลือก Supplier</option>
                {supplierOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '85px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormInput
                placeholder='น้ำมันตามแทงค์'
                disabled={true}
                style={{ width: '278px', marginLeft: "0px" }}
                value={selectedFuel?.label || ''}

              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>VOLUME (L) :</CFormLabel>
              <CFormInput type="text" value={volume ?? ''} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="ปริมาณการลงน้ำมัน" />
              <CFormLabel style={{ width: '167px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>PRICE (BAHT) :</CFormLabel>
              <CFormInput type="text" value={price ?? ''} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }} placeholder="ราคาการลงน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>DATE RANGE :</CFormLabel>
              <CDateRangePicker
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>VOL_START (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(volStart)} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="ปริมาณน้ำมันก่อนลง" disabled={true} /> 
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>VOL_END (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(volEnd)} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder="ปริมาณน้ำมันหลังลง" disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>ACTUAL_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(actualVol)} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันที่ลงจริง" disabled={true} />
              <CFormLabel style={{ width: '117px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>DIFF_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(diff)} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder="น้ำมันที่สูญหาย" disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description ?? ''} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหมายเหตุ" />
            </div>

          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>DELETE TANK</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>Are you sure you want to remove this record?</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9', color: '#dc3545' }}>
            <CIcon icon={cilX} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={handleDelete}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
*/