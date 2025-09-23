import React, { useState, useEffect } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CTimePicker } from '@coreui/react-pro';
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
  const [fuelLevelCode, setFuelLevelCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [now, setNow] = useState('');
  const [oilL, setOilL] = useState('');
  const [oilP, setOilP] = useState('')
  const [waterL, setWaterL] = useState('')
  const [waterP, setWaterP] = useState('')
  const [temp, setTemp] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [wHighAlarm, setWHighAlarm] = useState('');

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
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
  const formatDateTime = (date) => {
    if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
  };
  const handleEdit = () => {
    /*
    if (!tank.trim()) {
      alert("กรุณาSelect Tank");
      return;
    }
    if (!supplier.trim()) {
      alert("กรุณาเลือก Supplier");
      return;
    }
    if (!volume.trim()) {
      alert("กรุณากรอกปริมาณน้ำมันที่ลง");
      return;
    }
    if (isNaN(volume)) {
      alert("กรุณากรอกปริมาณน้ำมันเป็นตัวเลข");
      return;
    }
    if (!price.trim()) {
      alert("กรุณากรอกราคาน้ำมัน");
      return;
    }
    if (isNaN(price)) {
      alert("กรุณากรอกราคาน้ำมันเป็นตัวเลข");
      return;
    }*/
    if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
        user.CODE === userToEdit.CODE ? {
          ...user, CODE: fuelLevelCode, BRANCH: branch,
          TANK: tank,
          START: formatDateTime(dateStart),
          END: formatDateTime(dateEnd),
          NOW: now,
          OILL: oilL,
          OILP: oilP,
          WATERL: waterL,
          WATERP: waterP,
          TEMP: temp,
          HIGHALARM: highAlarm,
          HIGHALERT: highAlert,
          LOWALARM: lowAlarm,
          WHIGHALARM: wHighAlarm,
        } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPT_Probe || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setFuelLevelCode(targetUser.CODE);
      setBranch(targetUser.BRANCH || '')
      setTank(targetUser.TANK || '');
      setDateStart(targetUser.START ? new Date(targetUser.START.replace(/,/g, 'T')) : '');
      setDateEnd(targetUser.END ? new Date(targetUser.END.replace(/,/g, 'T')) : '')
      setNow(targetUser.NOW);
      setOilL(targetUser.OILL)
      setOilP(targetUser.OILP)
      setWaterL(targetUser.WATERL)
      setWaterP(targetUser.WATERP)
      setTemp(targetUser.TEMP);
      setHighAlarm(targetUser.HIGHALARM);
      setHighAlert(targetUser.HIGHALERT);
      setLowAlarm(targetUser.LOWALARM);
      setWHighAlarm(targetUser.WHIGHALARM);
      setEditModalOpen(true);
    } else {
      alert("You do not have permission to edit this information");
    }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_Probe?.includes('D')) {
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
      {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'BRANCH', label: 'BRANCH', _style: { width: 'auto' } },
          { key: 'TANK', label: 'TANK', _style: { width: '200px' } },
          { key: 'NOW', label: 'TIME', _style: { width: '180px' } },
          { key: 'OILL', label: 'OIL (L)', _style: { width: '90px' } },
          { key: 'OILP', label: 'OIL (%)', _style: { width: '90px' } },
          { key: 'WATERL', label: 'WATER (L)', _style: { width: '90px' } },
          { key: 'WATERP', label: 'WATER (%)', _style: { width: '90px' } },
          { key: 'TEMP', label: 'TEMP (C)', _style: { width: '80px' } },
          { key: 'HIGHALARM', label: 'HIGH ALARM(L)', _style: { width: '120px' } },
          { key: 'HIGHALERT', label: 'HIGH ALERT(L)', _style: { width: '120px' } },
          { key: 'LOWALARM', label: 'LOW ALARM(L)', _style: { width: '120px' } },
          { key: 'WHIGHALARM', label: 'WATER HIGH ALARM(L)', _style: { width: '120px' } },
        ]}
        itemsPerPage={99999}
        columnFilter
        columnSorter
        sorterValue={{ column: 'NOW', state: 'desc' }}
        pagination
        scopedColumns={{
          OILL: (item) => <td>{formatNumber(item.OILL)}</td>,
          WATERL: (item) => <td>{formatNumber(item.WATERL)}</td>,
          HIGHALARM: (item) => (
            <td style={{ color: parseFloat(item.OILL) >= parseFloat(item.HIGHALARM) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.HIGHALARM)}
            </td>
          ),
          HIGHALERT: (item) => (
            <td style={{ color: parseFloat(item.OILL) >= parseFloat(item.HIGHALERT) ? 'orange' : 'var(--cui-body-color)' }}>
              {formatNumber(item.HIGHALERT)}
            </td>
          ),
          LOWALARM: (item) => (
            <td style={{ color: parseFloat(item.OILL) <= parseFloat(item.LOWALARM) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.LOWALARM)}
            </td>
          ),
          WHIGHALARM: (item) => (
            <td style={{ color: parseFloat(item.WATERL) >= parseFloat(item.WHIGHALARM) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.WHIGHALARM)}
            </td>
          ),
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
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />

      {/*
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก BRANCH</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                  
              </CFormSelect>
              <CFormLabel style={{ width: '88px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '280px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก TANK</option>
                  <option value="แทงค์น้ำมันเบนซิน 95">แทงค์น้ำมันเบนซิน 95</option>
                  <option value="แทงค์น้ำมันดีเซล">แทงค์น้ำมันดีเซล</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ 91">แทงค์น้ำมันแก๊สโซฮอล์ 91</option>
                  <option value="แทงค์น้ำมันเบนซิน 91">แทงค์น้ำมันเบนซิน 91</option>
                  <option value="แทงค์น้ำมัน E85">แทงค์น้ำมัน E85</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ E20">แทงค์น้ำมันแก๊สโซฮอล์ E20</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ 95">แทงค์น้ำมันแก๊สโซฮอล์ 95</option>
                  <option value="แทงค์น้ำมัน E20">แทงค์น้ำมัน E20</option>
                  <option value="แทงค์น้ำมันดีเซล B20">แทงค์น้ำมันดีเซล B20</option>
                  
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>SUPPLIER :</CFormLabel>
              <CFormSelect value={supplier} onChange={(e) => setSupplier(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก Supplier</option>
                  <option value="บริษัท เอ บี ซี จำกัด">บริษัท เอ บี ซี จำกัด</option>
                  <option value="บริษัท ไทยรุ่งเรือง">บริษัท ไทยรุ่งเรือง</option>
                  <option value="บริษัท xyz Ltd.">บริษัท xyz Ltd.</option>
                  <option value="หจก. สมชายค้าไม้">หจก. สมชายค้าไม้</option>
                  <option value="บริษัท รุ่งอรุณ จำกัด">บริษัท รุ่งอรุณ จำกัด</option>
                  
              </CFormSelect>
              <CFormLabel style={{ width: '85px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ width: '285px', marginRight: '-20px'  }} disabled={true}>
                <option value="" disabled>เลือกน้ำมัน</option>
                  <option value="น้ำมันเบนซิน 95">น้ำมันเบนซิน 95</option>
                  <option value="น้ำมันดีเซล">น้ำมันดีเซล</option>
                  <option value="น้ำมันแก๊สโซฮอล์ 91">น้ำมันแก๊สโซฮอล์ 91</option>
                  <option value="น้ำมันเบนซิน 91">น้ำมันเบนซิน 91</option>
                  <option value="น้ำมัน E85">น้ำมัน E85</option>
                  <option value="น้ำมันแก๊สโซฮอล์ E20">น้ำมันแก๊สโซฮอล์ E20</option>
                  <option value="น้ำมันแก๊สโซฮอล์ 95">น้ำมันแก๊สโซฮอล์ 95</option>
                  <option value="น้ำมัน E20">น้ำมัน E20</option>
                  <option value="น้ำมันดีเซล B20">น้ำมันดีเซล B20</option>
                  
              </CFormSelect>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>VOLUME (L) :</CFormLabel>
              <CFormInput type="text" value={volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="ปริมาณการลงน้ำมัน"/>
              <CFormLabel style={{ width: '167px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PRICE (BAHT) :</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }}  placeholder="ราคาการลงน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DATE RANGE :</CFormLabel>
              <CDateRangePicker 
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VOL_START (L) :</CFormLabel>
              <CFormInput type="text" value={volStart} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="ปริมาณน้ำมันก่อนลง" disabled={true}/>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VOL_END (L) :</CFormLabel>
              <CFormInput type="text" value={volEnd} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder="ปริมาณน้ำมันหลังลง" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ACTUAL_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={actualVol} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันที่ลงจริง" disabled={true}/>
              <CFormLabel style={{ width: '117px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DIFF_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={diff} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder="น้ำมันที่สูญหาย" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหมายเหตุ"/>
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
      */}
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
