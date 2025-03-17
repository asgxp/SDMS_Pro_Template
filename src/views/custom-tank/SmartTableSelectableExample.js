import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [ptsCode, setPtsCode] = useState('');
  const [probe, setProbe] = useState('');
  const [capacity, setCapacity] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [heightAlarm, setHeightAlarm] = useState('');
  const [heightAlert, setHeightAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [lowAlert, setLowAlert] = useState('');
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
  if (!tankCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!ptsCode.trim()) {
    alert("กรุณาเลือก PTS");
    return;
  }
  if (!tankName.trim()) {
    alert("กรุณากรอกชื่อถัง");
    return;
  }
  if (!probe.trim()) {
    alert("กรุณากรอก Probe-ID");
    return;
  }
  if (!capacity.trim()) {
    alert("กรุณากรอกขนาดถัง");
    return;
  }
  if (!compOil.trim()) {
    alert("กรอกระดับความสูงน้ำมัน");
    return;
  }
  if (!compWater.trim()) {
    alert("กรอกระดับความสูงน้ำ");
    return;
  }
  if (!heightAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงการล้น");
    return;
  }
  if (!heightAlert.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงการเตือน");
    return;
  }
  if (!lowAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงว่าน้อยเกิน");
    return;
  }
  if (!lowAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกิน");
    return;
  }
  if (userToEdit !== null) {
      const newVolume = parseInt(capacity) - 1000
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: tankName, CODE: tankCode , PTS_CODE: ptsCode , PROBE_ID: probe , CAPACITY: capacity , VOLUME: newVolume.toString() , COMP_OIL: compOil , COMP_WATER: compWater , HEIGHTALARM: heightAlarm , HEIGHTALERT: heightAlert , LOWALARM: lowAlarm , LOWALERT: lowAlert } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

  const openEditModal = (user) => {
    setUserToEdit(user);
    setTankCode(user.CODE);
    setPtsCode(user.PTS_CODE || '');
    setTankName(user.NAME);
    setProbe(user.PROBE_ID);
    setCapacity(user.CAPACITY);
    setCompOil(user.COMP_OIL);
    setCompWater(user.COMP_WATER);
    setHeightAlarm(user.HEIGHTALARM);
    setHeightAlert(user.HEIGHTALERT);
    setLowAlarm(user.LOWALARM);
    setLowAlert(user.LOWALERT);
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

  return (
    <CCardBody>
       {/* แสดง CODE ที่ถูกเลือก */}
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'PTS_CODE', label: 'PTS_CODE', _style: { width: '120px' }},
          { key: 'NAME', label: 'NAME', _style: { width: 'auto' }},
          { key: 'PROBE_ID', label: 'PROBE_ID', _style: { width: '120px' }},
          { key: 'CAPACITY', label: 'CAPACITY(L)', _style: { width: '140px' } },
          { key: 'VOLUME', label: 'SYSTEM VOLUME(L)', _style: { width: '140px' } },
          { key: 'COMP_OIL', label: 'COMP OIL(MM)', _style: { width: '110px' } },
          { key: 'COMP_WATER', label: 'COMP WATER(MM)', _style: { width: '130px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' , flexShrink: 0},sorter: false, }
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          select: (item) => (
            <td>
              <CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />
            </td>
          ),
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '120px' }} placeholder="กรุณากรอก CODE" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_CODE :</CFormLabel>
              <CFormSelect value={ptsCode} onChange={(e) => setPtsCode(e.target.value)} style={{ width: '120px' }}>
                <option value="">เลือก PTS</option>
                  <option value="PT001">PT001</option>
                  <option value="PT002">PT002</option>
                  <option value="PT003">PT003</option>
                  <option value="PT004">PT004</option>
                  <option value="PT005">PT005</option>
                  <option value="PT006">PT006</option>
                  <option value="PT007">PT007</option>
                  <option value="PT008">PT008</option>
                  <option value="PT009">PT009</option>
                  <option value="PT010">PT010</option>
                  <option value="PT011">PT011</option>
                  <option value="PT012">PT012</option>
                  <option value="PT013">PT013</option>
                  <option value="PT014">PT014</option>
                  <option value="PT015">PT015</option>
                  <option value="PT016">PT016</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div> 
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TANK_NAME :</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '150px' }} />
            </div> 
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PROBE_ID :</CFormLabel>
              <CFormInput type="text" value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '120px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CAPACITY :</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '120px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMP_OIL :</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '120px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMP_WATER :</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '120px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>HEIGHT_ALARM :</CFormLabel>
              <CFormInput type="text" value={heightAlarm} onChange={(e) => setHeightAlarm(e.target.value)} style={{ width: '150px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>HEIGHT_ALERT :</CFormLabel>
              <CFormInput type="text" value={heightAlert} onChange={(e) => setHeightAlert(e.target.value)} style={{ width: '150px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '130px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>LOW_ALARM :</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '130px' }}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '130px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>LOW_ALERT :</CFormLabel>
              <CFormInput type="text" value={lowAlert} onChange={(e) => setLowAlert(e.target.value)} style={{ width: '130px' }}/>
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE TANK</CModalTitle>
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
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
