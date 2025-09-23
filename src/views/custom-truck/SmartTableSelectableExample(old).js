import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CInputGroup, CInputGroupText, CCol, CFormTextarea, CMultiSelect } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import MultiSelect from './MultiSelect';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
//import CMultiSelect from './MultiSelect';
import { it } from 'date-fns/locale';

const SmartTableSelectableExample = ({
    usersData,
    setUsersData,
    openQrCodeModal,
    currentPage,
    setCurrentPage,
    itemsPerPage, }) => {
    const { user } = useAuth();
    const [selected, setSelected] = useState([]);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [userToEdit, setUserToEdit] = useState(null);
    const [truckCode, setTruckCode] = useState('');
    const [truckName, setTruckName] = useState('');
    const [truckTypeOptions, setTruckTypeOptions] = useState([]);
    const [selectedTruckType, setSelectedTruckType] = useState('');
    const [branchOptions, setBranchOptions] = useState([]);
    const [selectedBranch, setSelectedBranch] = useState('');
    const [fuelBranchOptions, setFuelBranchOptions] = useState([]);
    const [selectedFuelBranch, setSelectedFuelBranch] = useState([]);
    const [limit, setLimit] = useState('');
    const [unit, setUnit] = useState('');
    const [fuelTypeOptions, setFuelTypeOptions] = useState([]);
    const [selectedFuelType, setSelectedFuelType] = useState('');
    const [miles, setMiles] = useState('');
    const [IDCard, setIDCard] = useState('');
    const [pin, setPin] = useState('');
    const [rate, setRate] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const formatNumber = (value) => {
        const number = parseFloat(value);
        if (isNaN(number)) return value;
        return number.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        });
    };
    /*
      const branchList = [
        "สาขาปตท.สุขุมวิท",
        "สาขาบางจาก เพลินจิต",
        "สาขาเชลล์ สีลม",
        "สาขาเอสโซ่ พระราม9",
        "สาขาคาลเท็กซ์ เจริญกรุง",
      ]
        branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร
    */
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
                    url: `/api/Truck/${userToDelete}`,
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

            } catch (error) {
                console.error("Error deleting truck:", error);
                alert(error?.response?.data?.Error?.message || "An error occurred while deleting the information");
            }
        }
    };

    const ApiBranch = useSelector((state) => state.ApiBranch)

    useEffect(() => {

        setBranchOptions(ApiBranch)
        setFuelBranchOptions(ApiBranch)

    }, [ApiBranch])

    useEffect(() => {
        const fetchFuelTypeOptions = async () => {
            const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

            try {
                const response = await axiosInstance.get("/api/FuelGradeType/page", {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true,
                });

                // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
                const options = response.data.data.map(fueltype => ({
                    label: fueltype.Name,
                    value: fueltype.Code,
                }));

                setFuelTypeOptions(options);

            } catch (err) {
                console.error("Unable to retrieve Fuel Type data", err);
            }
        };

        fetchFuelTypeOptions();

    }, []);

    useEffect(() => {
        const fetchTruckTypeOptions = async () => {
            const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

            try {
                const response = await axiosInstance.get("/api/TruckType/page", {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true,
                });

                // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
                const options = response.data.data.map(trucktype => ({
                    label: trucktype.Name,
                    value: trucktype.Code,
                }));

                setTruckTypeOptions(options);

            } catch (err) {
                console.error("Unable to retrieve Truck Type data", err);
            }
        };

        fetchTruckTypeOptions();

    }, []);


    const handleEdit = async () => {
        if (!truckName.trim()) {
            alert("Please enter the truck number.");
            return;
        }
        if (!selectedTruckType.trim()) {
            alert("Please select the truck type.");
            return;
        }
        if (limit === '' || limit === null) {
            alert("Please enter the fuel amount.");
            return;
        }
        if (limit != null && String(limit).trim() !== "" && isNaN(Number(limit))) {
            alert("Please enter a valid fuel amount (numbers only).");
            return;
        }
        if (!selectedFuelType.trim()) {
            alert("Please select the fuel type.");
            return;
        }
        if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
            alert("Please enter a valid mileage (numbers only).");
            return;
        }
        if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
            alert("Please enter a valid rate (numbers only).");
            return;
        }
        if (!selectedBranch.trim()) {
            alert("Please select a branch.");
            return;
        }
        const finalFuelBranch =
            selectedFuelBranch.length === 0
                ? ['ALL']
                : selectedFuelBranch.map(b => b.value);

        try {
            const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
            const response = await axiosInstance.patch(
                `/api/Truck/${userToEdit.Code}`,
                {
                    // Code: truckCode,
                    Name: truckName,
                    Branch_Code: selectedBranch,
                    TruckType_Code: selectedTruckType,
                    FuelingBranch: finalFuelBranch,
                    IDCard: IDCard,
                    PIN: pin.trim() === '' ? null : pin,
                    Miles: miles,
                    Username: username,
                    Password: password.trim() === '' ? null : password,
                    LimitFillingMod: unit,
                    LimitFillingDose: limit,
                    FuelGradeType_Code: selectedFuelType,
                    KMPerLIT: rate,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );

            console.log("PATCH response:", response.data);

            const updatedItem = response.data?.data;

            const updatedUsers = usersData.map(user =>
                user.Code === userToEdit.Code
                    ? {
                        ...user,
                        Code: updatedItem.Code,
                        Name: updatedItem.Name,
                        Branch_Code: selectedBranch,
                        Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
                        TruckType_Code: selectedTruckType,
                        TruckType_Name: truckTypeOptions.find(b => b.value === selectedTruckType)?.label || '',
                        FuelingBranch: finalFuelBranch,
                        IDCard: updatedItem.IDCard,
                        PIN: updatedItem.PIN,
                        Miles: updatedItem.Miles,
                        LimitFillingMod: updatedItem.LimitFillingMod,
                        LimitFillingDose: updatedItem.LimitFillingDose,
                        FuelGradeType_Code: selectedFuelType,
                        FuelGradeType_Name: fuelTypeOptions.find(b => b.value === selectedFuelType)?.label || '',
                        KMPerLIT: updatedItem.KMPerLIT,
                        Username: updatedItem.Username,
                        Password: updatedItem.Password,
                    }
                    : user
            );

            setUsersData(updatedUsers);
            closeEditModal();
        } catch (error) {
            console.error("Error updating truck:", error);
            alert("An error occurred while updating the information");
        }
    };

    const openEditModal = (targetUser) => {
        const permission = user?.LEVEL?.VIPM_Truck || '----'; // จาก useAuth()

        if (permission.includes('E')) {
            setUserToEdit(targetUser);
            setTruckCode(targetUser.Code);
            setTruckName(targetUser.Name || '');
            setSelectedTruckType(targetUser.TruckType_Code || '');
            setLimit(targetUser.LimitFillingDose ?? 0);
            setUnit(targetUser.LimitFillingMod || 'L/DAY');
            setSelectedFuelType(targetUser.FuelGradeType_Code || '');
            setMiles(targetUser.Miles ?? 0);
            setRate(targetUser.KMPerLIT ?? 0);
            setIDCard(targetUser.IDCard || '');
            setPin('');
            setSelectedBranch(targetUser.Branch_Code || '');
            let fuelBranchArray = [];
            try {
                if (Array.isArray(targetUser.FuelingBranch)) {
                    fuelBranchArray = targetUser.FuelingBranch.map(b => ({
                        label: fuelBranchOptions.find(opt => opt.value === b)?.label || b,
                        value: b,
                    }));
                } else if (typeof targetUser.FuelingBranch === 'string' && targetUser.FuelingBranch.startsWith('[')) {
                    const parsed = JSON.parse(targetUser.FuelingBranch);
                    fuelBranchArray = parsed.map(b => ({
                        label: fuelBranchOptions.find(opt => opt.value === b)?.label || b,
                        value: b,
                    }));
                }
            } catch (error) {
                console.error('Error parsing FuelingBranch:', error);
            }

            setSelectedFuelBranch(fuelBranchArray);
            setUsername(targetUser.Username);
            setPassword('');
            setEditModalOpen(true);
        } else {
            alert("You do not have permission to edit this information");
        }
    };

    const openDeleteModal = (Code) => {
        if (user?.LEVEL?.VIPM_Truck?.includes('D')) {
            setUserToDelete(Code);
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
            {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
            <CSmartTable
                items={usersData}
                columns={[
                    { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
                    { key: 'Code', label: 'CODE', _style: { width: '100px' } },
                    { key: 'Name', label: 'NAME', _style: { width: '130px' } },
                    { key: 'TruckType_Name', label: 'TYPE', _style: { width: '180px' } },
                    { key: 'LimitFillingDose', label: 'LIMIT', _style: { width: '80px' } },
                    { key: 'LimitFillingMod', label: 'UNIT', _style: { width: '130px' } },
                    { key: 'FuelGradeType_Name', label: 'FUEL', _style: { width: '130px' } },
                    { key: 'Branch_Name', label: 'BRANCH' },
                    { key: 'EDIT', label: 'EDIT', _style: { width: '150px', flexShrink: 0 }, sorter: false, }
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
                        <td style={{ textAlign: 'right' }}>
                        </td>
                    ),
                    EDIT: (item) => (
                        <td>
                            <CButton color="gradient" size="sm" onClick={() => openQrCodeModal(item)}>
                                <CIcon icon={cilQrCode} size="lg" />
                            </CButton>
                            <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                                <CIcon icon={cilPencil} size="lg" />
                            </CButton>
                            <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.Code)}>
                                <CIcon icon={cilTrash} size="lg" />
                            </CButton>
                        </td>
                    ),
                    LimitFillingDose: (item) => (
                        <td>{formatNumber(item.LimitFillingDose)}</td>
                    ),
                    LimitFillingMod: (item) => (
                        <td style={{ textAlign: 'left' }}>
                            {{
                                day: 'L/DAY',
                                month: 'L/MONTH',
                                year: 'L/YEAR',
                            }[item.LimitFillingMod] || item.LimitFillingMod}
                        </td>
                    ),
                }}
                tableProps={{ hover: true }}
            />


            <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
                <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
                    <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT TRUCK</CModalTitle>
                    <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
                        <CIcon icon={cilX} style={{ fontSize: '17px' }} />
                    </CButton>
                </CModalHeader>
                <CModalBody>
                    <CForm>
                        <div className="row row-cols-1 row-cols-lg-2 g-3">
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>CODE :</CFormLabel>
                                    <CFormInput type="text" value={truckCode} className="w-100" onChange={(e) => setTruckCode(e.target.value)} placeholder="Leave blank to auto-generate" readOnly />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>NAME :</CFormLabel>
                                    <CFormInput type="text" value={truckName} className="w-100" onChange={(e) => setTruckName(e.target.value)} placeholder="Enter truck number" />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>TYPE :</CFormLabel>
                                    <CFormSelect value={selectedTruckType} className="w-100" onChange={(e) => setSelectedTruckType(e.target.value)}>
                                        <option value="" disabled={true}>Select Truck Type</option>
                                        {truckTypeOptions.map((truck) => (
                                            <option key={truck.value} value={truck.value}>
                                                {truck.label}
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                            </div>

                            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>LIMIT :</CFormLabel>
              <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="Enter Fuel Volume" />
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>UNIT :</CFormLabel>
              <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
                <option value="" disabled>Select Unit</option>
                <option value="day">L/DAY</option>
                <option value="month">L/MONTH</option>
                <option value="year">L/YEAR</option>
              </CFormSelect>
            </div> */}

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>FUEL :</CFormLabel>
                                    <CFormSelect value={selectedFuelType} className="w-100" onChange={(e) => setSelectedFuelType(e.target.value)}>
                                        <option value="" disabled={true}>Select Fuel</option>
                                        {fuelTypeOptions.map((fuelType) => (
                                            <option key={fuelType.value} value={fuelType.value}>
                                                {fuelType.label}
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>
                                        MILEAGE :
                                    </CFormLabel>

                                    <CInputGroup className="w-100">
                                        <CFormInput
                                            type="text"
                                            value={miles}
                                            onChange={(e) => setMiles(e.target.value)}
                                            placeholder="Enter mileage"
                                        />
                                        <CInputGroupText>KM</CInputGroupText>
                                    </CInputGroup>
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>
                                        FUEL CONS. :
                                    </CFormLabel>

                                    <CInputGroup className="w-100">
                                        <CFormInput
                                            type="text"
                                            value={rate}
                                            onChange={(e) => setRate(e.target.value)}
                                            placeholder="Fuel consumption rate"
                                        />
                                        <CInputGroupText>KM/L</CInputGroupText>
                                    </CInputGroup>
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>BRANCH :</CFormLabel>
                                    <CFormSelect value={selectedBranch} className="w-100" onChange={(e) => setSelectedBranch(e.target.value)}>
                                        <option value="" disabled={true}>Select Branch</option>
                                        {branchOptions.map((branch) => (
                                            <option key={branch.value} value={branch.value}>
                                                {branch.label}
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>FUEL STATION :</CFormLabel>
                                    <CMultiSelect
                                        options={fuelBranchOptions}
                                        selectedValues={selectedFuelBranch}
                                        onChange={setSelectedFuelBranch}
                                        placeholder="Select Fuel Station"
                                        className="w-100"
                                    />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>ID_CARD :</CFormLabel>
                                    <CFormInput type="text" value={IDCard} className="w-100" onChange={(e) => setIDCard(e.target.value)} placeholder="Enter ID card number" />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>PIN :</CFormLabel>
                                    <CFormInput type="text" value={pin} className="w-100" onChange={(e) => setPin(e.target.value)} placeholder="Enter PIN code" />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>USERNAME :</CFormLabel>
                                    <CFormInput type="text" value={username} className="w-100" onChange={(e) => setUsername(e.target.value)} placeholder="Enter username" />
                                </div>
                            </div>

                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>PASSWORD :</CFormLabel>
                                    <CFormInput type="text" value={password} className="w-100" onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
                                </div>
                            </div>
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
                    <CModalTitle style={{ fontSize: '17px', flex: 1 }}>DELETE TRUCK</CModalTitle>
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
