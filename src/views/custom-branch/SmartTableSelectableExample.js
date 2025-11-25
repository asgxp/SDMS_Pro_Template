import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({ usersData,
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
  const [reset, setReset] = useState(0);
  const [miles, setMiles] = useState(0);
  const [nozzle, setNozzle] = useState(1);
  const [newJob, setNewJob] = useState(0);
  const [confirm, setConfirm] = useState(1);
  //const [cancel, setCancel] = useState(0);
  //const [system, setSystem] = useState('');
  const [expire, setExpire] = useState('300');
  const [jobEnd, setJobEnd] = useState(0);
  const [adminConfirm, setAdminConfirm] = useState(0);
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [receiptHead, setReceiptHead] = useState('');
  const [receiptEnd, setReceiptEnd] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);
  const dispatch = useDispatch();

  const milesOptions = [
    { value: 0, label: t("No-need") },
    { value: 1, label: t("Admin") },
    { value: 2, label: t("Kiosk") },
    { value: 3, label: t("All") }
  ];

  const resetOptions = [
    { value: 0, label: t("Not-Allowed") },
    { value: 1, label: t("Allowed") },
  ];

  /*const cancelOptions = [
    { value: 0, label: "Not-Allowed" },
    { value: 1, label: "Allowed" },
  ];*/

  // const confirmOptions = [
  //   { value: 1, label: "รถ" },
  //   { value: 2, label: "คนขับ" },
  //   { value: 3, label: "รถ-คนขับ" },
  //   { value: 4, label: "คนขับ-รถ" }
  // ];

  const confirmOptions = [
    { value: 1, label: t("Truck") },
    { value: 2, label: t("Employee") },
    { value: 3, label: t("Truck-Employee") },
    { value: 4, label: t("Employee-Truck") }
  ];


  const newJobOptions = [
    { value: 0, label: t("Admin") },
    { value: 1, label: t("Kiosk") },
  ];
  const nozzleOptions = [
    { value: 0, label: t("Not-Allowed") },
    { value: 1, label: t("Allowed") },
  ];
  /*
    const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
      setSelected(prevSelected => e.target.checked
        ? [...prevSelected, code]
        : prevSelected.filter(itemCode => itemCode !== code)
      );
    };
  */
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Branch/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.Code !== userToDelete);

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
        Swal.fire({
          icon: "success",
          title: t("Data deleted successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting branch:", error);
        alert(error?.response?.data?.Error?.message || t("An error occurred while deleting the information"));
      }
    }
  };

  const handleEdit = async () => {
    // if (!branchCode.trim()) {
    //   alert("Please enter the branch code.");
    //   return;
    // }
    if (!branchName.trim()) {
      alert(t("Please enter the branch name."));
      return;
    }
    if (!description.trim()) {
      alert(t("Please enter a description."));
      return;
    }
    // if (!address.trim()) {
    //   alert("Please enter the address.");
    //   return;
    // }
    if (!receiptHead.trim()) {
      alert(t("Please enter the receipt header."));
      return;
    }
    if (!receiptEnd.trim()) {
      alert(t("Please enter the receipt footer."));
      return;
    }
    /*
    if (!system || system.trim() === '') {
      alert("Please select a system.");
      return;
    }
    */
    if (miles === null || miles === undefined || isNaN(miles)) {
      alert(t("Please specify who records the mileage."));
      return;
    }
    if (!expire || expire.trim() === '') {
      alert(t("Please specify the expiration period."));
      return;
    }
    if (isNaN(Number(expire))) {
      alert(t("Expiration period must be a number."));
      return;
    }

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Branch/${userToEdit.Code}`,
        {
          //Code: branchCode,
          Name: branchName,
          Description: description,
          Address: address,
          ReceiptHeader: receiptHead,
          ReceiptEnd: receiptEnd,
          Systems: 'SDMS',
          NJAdminNozzle: nozzle,
          NJAdminJobReset: reset,
          Kiosk_NewJob: newJob,
          Kiosk_ConfirmMod: confirm,
          Kiosk_JobCancel: 1,
          Server_CheckMiles: miles,
          Server_JobExpire: expire,
          JobEnd_Auto: jobEnd,
          Server_AdminConfirm: adminConfirm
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

      console.log("👉 PATCH response:", response.data);
      console.log("👉 updatedItem:", updatedItem);

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            Description: updatedItem.Description,
            Address: updatedItem.Address,
            ReceiptHeader: updatedItem.ReceiptHeader,
            ReceiptEnd: updatedItem.ReceiptEnd,
            //Systems: updatedItem.Systems,
            NJAdminNozzle: updatedItem.NJAdminNozzle,
            NJAdminJobReset: updatedItem.NJAdminJobReset,
            Kiosk_NewJob: updatedItem.Kiosk_NewJob,
            Kiosk_ConfirmMod: updatedItem.Kiosk_ConfirmMod,
            //Kiosk_JobCancel: updatedItem.Kiosk_JobCancel,
            Server_CheckMiles: updatedItem.Server_CheckMiles,
            Server_JobExpire: updatedItem.Server_JobExpire,
            JobEnd_Auto: updatedItem.JobEnd_Auto,
            Server_AdminConfirm: updatedItem.Server_AdminConfirm
          }
          : user
      );

      setUsersData(updatedUsers);
      dispatch({
        type: 'SET_REFRESH',
        branchCode: branchCode,
        check_miles: miles,
      });
      console.log(" Dispatch CheckMiles after edit:", branchCode, miles);
      closeEditModal();
      Swal.fire({
        icon: "success",
        title: t("Data updated successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Error updating branch:", error);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPM_Branch || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setBranchCode(targetUser.Code);
      setBranchName(targetUser.Name);
      setDescription(targetUser.Description);
      setAddress(targetUser.Address);
      setReceiptHead(targetUser.ReceiptHeader);
      setReceiptEnd(targetUser.ReceiptEnd);
      //setSystem(targetUser.Systems ?? 'SDMS');
      setNozzle(targetUser.NJAdminNozzle ?? 1);
      setReset(targetUser.NJAdminJobReset ?? 0);
      setNewJob(targetUser.Kiosk_NewJob ?? 0);
      setConfirm(targetUser.Kiosk_ConfirmMod ?? 1);
      //setCancel(targetUser.Kiosk_JobCancel ?? 0);
      setMiles(targetUser.Server_CheckMiles ?? 0);
      setExpire(targetUser.Server_JobExpire ?? '300');
      setJobEnd(targetUser.JobEnd_Auto ?? 0);
      setAdminConfirm(targetUser.Server_AdminConfirm ?? 0);
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_Branch?.includes('D')) {
      setUserToDelete(Code);
      setDeleteModalOpen(true);
    } else {
      alert(t("You do not have permission to delete information."));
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
      {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'Code', label: t('CODE'), _style: { width: '80px' } },
          { key: 'Name', label: t('NAME'), _style: { width: 'auto' } },
          { key: 'Description', label: t('DESCRIPTION'), _style: { width: 'auto' } },
          { key: 'Address', label: t('ADDRESS'), _style: { width: 'auto' } },
          //{ key: 'Systems', label: 'SYSTEM', _style: { width: '120px' }},
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
        columnFilter
        columnSorter
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          select: (item) => (
            <td>{/*
              <CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />*/}
            </td>
          ),
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.Code)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT BRANCH')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={branchCode} onChange={(e) => setBranchCode(e.target.value)} style={{ width: '210px' }} placeholder="Enter Branch Code" readOnly />
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-45px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '210px' }} placeholder="Enter Branch Name" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '210px' }} placeholder="Enter Branch Description" />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '23px', fontWeight: '500' }}>RECEIPT_HEAD :</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '170px' }} placeholder="Enter Receipt_Head" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '210px' }} placeholder="Enter Address" />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '14px', fontWeight: '500' }}>RECEIPT_END :</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '180px' }} placeholder="Enter Receipt_End" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>CHANGE NOZZLE :</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>Select Permission</option>
                {nozzleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>

              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>CONFIRM MODE :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(Number(e.target.value))} style={{ width: '165px' }}>
                <option value="" disabled>Card Tap Mode</option>
                {confirmOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>CREATE NEWJOB :</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>NewJob Option</option>
                {newJobOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-7px', fontWeight: '500' }}>JOB RESET :</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(Number(e.target.value))} style={{ width: '200px' }}>
                <option value="" disabled>Card Tap Reset</option>
                {resetOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>CHECK MILES :</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>Mileage Recording</option>
                {milesOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-2px', fontWeight: '500' }}>JOB EXPIRE :</CFormLabel>
              <CFormInput type="text" value={expire} onChange={(e) => setExpire(e.target.value)} style={{ width: '70px' }} placeholder="Set Expiration Time" />
              <CFormLabel style={{ width: '40px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '0px', fontWeight: '500' }}>SEC</CFormLabel>
            </div> */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={branchCode} onChange={(e) => setBranchCode(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Code")} readOnly />
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-45px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Description")} />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '23px', fontWeight: '500' }}>{t('RECEIPT_HEAD :')}</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '170px' }} placeholder={t("Enter Receipt_Head")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('ADDRESS :')}</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Address")} />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '14px', fontWeight: '500' }}>{t('RECEIPT_END :')}</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '180px' }} placeholder={t("Enter Receipt_End")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CHANGE NOZZLE :')}</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('Select Permission')}</option>
                {nozzleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>

              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('CONFIRM MODE :')}</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(Number(e.target.value))} style={{ width: '165px' }}>
                <option value="" disabled>{t('Card Tap Mode')}</option>
                {confirmOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CREATE NEWJOB :')}</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('NewJob Option')}</option>
                {newJobOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-7px', fontWeight: '500' }}>{t('JOB RESET :')}</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(Number(e.target.value))} style={{ width: '200px' }}>
                <option value="" disabled>{t('Card Tap Reset')}</option>
                {resetOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CHECK MILES :')}</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('Mileage Recording')}</option>
                {milesOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-2px', fontWeight: '500' }}>{t('JOB EXPIRE :')}</CFormLabel>
              <CFormInput type="text" value={expire} onChange={(e) => setExpire(e.target.value)} style={{ width: '70px' }} placeholder={t("Set Expiration Time")} />
              <CFormLabel style={{ width: '40px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '0px', fontWeight: '500' }}>{t('SEC')}</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('JOB END :')}</CFormLabel>
              <CFormCheck label={<span style={{ color: '#9ba2a8ff' }}>(Mileage or TimeEnd)</span>}
                checked={jobEnd}
                onChange={(e) => {
                  const value = e.target.checked ? 1 : 0;
                  setJobEnd(value);
                }} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('ADMIN CONFIRM :')}</CFormLabel>
              <CFormCheck label={<span style={{ color: '#9ba2a8ff' }}>(Server Confirm)</span>}
                checked={adminConfirm === 1}
                onChange={(e) => {
                  const confirmValue = e.target.checked ? 1 : 0;
                  setAdminConfirm(confirmValue);
                }} />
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE BRANCH')}</CModalTitle>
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
