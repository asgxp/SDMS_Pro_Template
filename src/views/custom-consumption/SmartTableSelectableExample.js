import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [consCode, setConsCode] = useState('');
  const [branch, setBranch] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
  const [truck, setTruck] = useState('');
  const [type, setType] = useState('');
  const [miles, setMiles] = useState('');
  const [rate, setRate] = useState('');
  const [route, setRoute] = useState('');
  const [price, setPrice] = useState('');
  const [volume, setVolume] = useState('');
  const [amount, setAmount] = useState('');

  const formatNumber = (value ,noDecimal = false) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: noDecimal ? 0 : 2,
    maximumFractionDigits: noDecimal ? 0 : 2,
  });
  };

  const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
    setSelected(prevSelected => e.target.checked
      ? [...prevSelected, code]
      : prevSelected.filter(itemCode => itemCode !== code)
    );
  };

  const handleDelete = () => {
    if (userToDelete !== null) {
      setUsersData(prevUsers => prevUsers.filter(user => user.id !== userToDelete));  // ใช้ setUsersData เพื่อลบข้อมูล
      closeDeleteModal();
    }
  };

const handleEdit = () => {
  const currentDate = new Date();// รับวันที่ปัจจุบัน
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
  const day = currentDate.getDate().toString().padStart(2,'0')
  const hours = currentDate.getHours().toString().padStart(2,'0')
  const minutes = currentDate.getMinutes().toString().padStart(2,'0')
  const seconds = currentDate.getSeconds().toString().padStart(2,'0')

  const formatDate = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`

  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, CODE: consCode , BRANCH: branch,
            EMPLOYEE: employee,
            DEPARTMENT: department,
            TRUCK: truck,
            TYPE: type,
            MILES: miles,
            RATE: rate,
            ROUTE: route,
            PRICE: price,
            VOLUME: volume,
            AMOUNT: amount
        } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

 /* const openEditModal = (user) => {
    setUserToEdit(user);
    setCompCode(user.CODE);
    setCompName(user.COMPANY);
    setAddress(user.ADDRESS);
    setPhone(user.PHONE);
    setTaxID(user.TAX_ID);
    setBranch(user.BRANCH || '');
    setEditModalOpen(true);
  };

  const openDeleteModal = (id) => {
    setUserToDelete(id);
    setDeleteModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setUserToEdit(null);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };
*/
  return (
    <CCardBody>
       {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'DATE', label: 'DATE', _style: { width: '180px' } },
          { key: 'BRANCH', label: 'STATION', _style: { width: 'auto' }},
          { key: 'EMPLOYEE', label: 'EMPLOYEE', _style: { width: '150px' }},
          { key: 'DEPARTMENT', label: 'DEPARTMENT', _style: { width: '150px' }},
          { key: 'TRUCK', label: 'TRUCK', _style: { width: '110px' }},
          { key: 'TYPE', label: 'TYPE', _style: { width: '130px' }},
          { key: 'MILES', label: 'MILES (KM)', _style: { width: '90px' }},
          { key: 'RATE', label: 'RATE (KM/L)', _style: { width: '90px' }},
          { key: 'ROUTE', label: 'ROUTE', _style: { width: '160px' }},
          { key: 'PRICE', label: 'PRICE (BAHT/L)', _style: { width: '110px' } },
          { key: 'VOLUME', label: 'VOLUME (L)', _style: { width: '130px' } },
          { key: 'AMOUNT', label: 'AMOUNT (BAHT)', _style: { width: '110px' } },
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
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
          MILES: (item) => (<td>{formatNumber(item.MILES, true)}</td>),
          RATE: (item) => (<td>{formatNumber(item.RATE, true)}</td>),
          PRICE: (item) => (<td>{formatNumber(item.PRICE)}</td>),
          VOLUME: (item) => (<td>{formatNumber(item.VOLUME)}</td>),
          AMOUNT: (item) => {
            const priceRaw = parseFloat(item.PRICE);
            const volumeRaw = parseFloat(item.VOLUME);
            const amount = priceRaw * volumeRaw;
            if (isNaN(amount)) return <td>-</td>;
            return <td>{formatNumber(amount)}</td>;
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

      {/*
      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT SUPPLIER</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE : </CFormLabel>
            <CFormInput type="text" value={compCode} onChange={(e) => setCompCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>COMPANY : </CFormLabel>
            <CFormInput type="text" value={compName} onChange={(e) => setCompName(e.target.value)} style={{ width: '200px' }}/>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ADDRESS :</CFormLabel>
            <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PHONE :</CFormLabel>
            <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px'}}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TAX_ID :</CFormLabel>
            <CFormInput type="text" value={taxid} onChange={(e) => setTaxID(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
            <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกสาขา</option>
                <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>

            </CFormSelect>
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
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white',height:'42px' }} className="position-relative">
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE SUPPLIER</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
                      <CIcon icon={cilX} size = "lg" />
                    </CButton>
        </CModalHeader>
        <CModalBody style={{paddingTop:'30px',paddingBottom:'30px'}}>Are you sure you want to remove this record?</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9' , color: '#dc3545'}}>
            <CIcon icon={cilX} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={handleDelete}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
      */}
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
