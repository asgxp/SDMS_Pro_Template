import React, { useState,useEffect } from 'react';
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
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [probe, setProbe] = useState('');
  const [capacity, setCapacity] = useState('');
  const [tankType, setTankType] = useState('');
  const [vertical, setVertical] = useState('')
  const [actualOil, setActualOil] = useState('')
  const [probeOil, setProbeOil] = useState('')
  const [horizontal, setHorizontal] = useState('')
  const [length, setLength] = useState('')
  const [calc, setCalc] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [waterHighAlarm, setWaterHighAlarm] = useState('');
  const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
    setSelected(prevSelected => e.target.checked
      ? [...prevSelected, code]
      : prevSelected.filter(itemCode => itemCode !== code)
    );
  };

  const formatNumber = (value ,noDecimal = false) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: noDecimal ? 0 : 2,
    maximumFractionDigits: noDecimal ? 0 : 2,
  });
};


  const handleDelete = () => {
    if (userToDelete !== null) {
      setUsersData(prevUsers => prevUsers.filter(user => user.id !== userToDelete));  // ใช้ setUsersData เพื่อลบข้อมูล
      closeDeleteModal();
    }
  };
/*
   useEffect(() => {
      if (
        compOil && probeOil &&
        !isNaN(compOil) && !isNaN(probeOil)
      ) {
        const comp = parseFloat(compOil);
        const probe = parseFloat(probeOil);
        const calculatedActualOil = comp + probe;
        setActualOil(calculatedActualOil.toFixed(2));
    
        if (
          vertical && horizontal && length &&
          !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length) &&
          tankType
        ) {
          const a = parseFloat(horizontal); // mm
          const b = parseFloat(vertical);   // mm
          const h = calculatedActualOil;    // mm
          const l = parseFloat(length);     // mm
    
          const mm3ToLiters = (mm3) => mm3 / 1_000_000;
          let volume = 0;
    
          if (tankType === 'Vertical') {
            // ถังแนวตั้ง (วงรี)
            volume = mm3ToLiters((Math.PI * a * b / 4) * h);
          } else if (tankType === 'Horizontal') {
            // ถังแนวนอน (วงรี)
            if (h >= 0 && h <= b) {
              const acosPart = Math.acos((b - h) / b);
              const sqrtPart = Math.sqrt(b ** 2 - (b - h) ** 2);
    
              const A_segment = a * b * acosPart - (b - h) * sqrtPart;
              volume = mm3ToLiters(A_segment * l);
            } else {
              setVolume('');
              return;
            }
          } else {
            setVolume('');
            return;
          }
    
          setVolume(volume.toFixed(2)); // ลิตร
        } else {
          setVolume('');
        }
      } else {
        setActualOil('');
        setVolume('');
      }
    }, [vertical, horizontal, length, compOil, probeOil, tankType]);
    */
   useEffect(() => {
     
       if (
         vertical && horizontal && length &&
         !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length)
       ) {
         const a = parseFloat(horizontal); // mm
         const b = parseFloat(vertical);   // mm
         const l = parseFloat(length);     // mm
   
           const calc = Math.PI*a*b*l / 4_000_000;    // ลิตร
           setCalc(parseFloat(calc.toFixed(2)));
         } else {
           setCalc('');
         }
     }, [vertical, horizontal, length, compOil, probeOil]);
const handleEdit = () => {
  if (!tankCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!ctlCode.trim()) {
    alert("กรุณาเลือก CTL");
    return;
  }
  if (!tankName.trim()) {
    alert("กรุณากรอกชื่อแทงค์");
    return;
  }
  if (!probe.trim()) {
    alert("กรุณากรอก Probe-ID");
    return;
  }
  if (!capacity.trim()) {
    alert("กรุณากรอกขนาดแทงค์");
    return;
  }
  if (isNaN(capacity)) {
    alert("กรุณากรอกขนาดแทงค์เป็นตัวเลข");
    return;
  }
  if (!highAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกิน");
    return;
  }
  if (isNaN(highAlarm)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกินเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!highAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูง");
    return;
  }
  if (isNaN(highAlert)) {
    alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูงเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!lowAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกิน");
    return;
  }
  if (isNaN(lowAlarm)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกินเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!waterHighAlarm.trim()) {
    alert("กรอกเลขเตือนน้ำมากเกินไป");
    return;
  }
  if (isNaN(waterHighAlarm)) {
    alert("กรอกเลขเตือนน้ำมากเป็นตัวเลขเท่านั้น");
    return;
  }
  if (userToEdit !== null) {
      //const newVolume = parseInt(capacity) - 1000
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: tankName, CODE: tankCode , CTL_CODE: ctlCode,
            PROBE_ID: probe,
            CAPACITY: capacity,
            CALC: calc,
            TYPE: tankType,
            VERTICAL: vertical,
            HORIZONTAL: horizontal,
            LENGTH: length,
            COMP_OIL: compOil,
            COMP_WATER: compWater,
            HIGHALARM: highAlarm,
            HIGHALERT: highAlert,
            LOWALARM: lowAlarm,
            WATERHIGH: waterHighAlarm, } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPS_Tank || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setTankCode(targetUser.CODE);
    setCtlCode(targetUser.CTL_CODE || '')
    setTankName(targetUser.NAME);
    setProbe(targetUser.PROBE_ID || '');
    setCapacity(targetUser.CAPACITY);
    setTankType(targetUser.TYPE || '');
    setVertical(targetUser.VERTICAL)
    setHorizontal(targetUser.HORIZONTAL)
    setLength(targetUser.LENGTH)
    //setVolume(targetUser.VOLUME)
    setCompOil(targetUser.COMP_OIL);
    setCompWater(targetUser.COMP_WATER);
    setHighAlarm(targetUser.HIGHALARM);
    setHighAlert(targetUser.HIGHALERT);
    setLowAlarm(targetUser.LOWALARM);
    setWaterHighAlarm(targetUser.WATERHIGH);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPS_Tank?.includes('D')) {
    setUserToDelete(id);
    setDeleteModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการลบข้อมูล");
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
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'CTL_CODE', label: 'CTL_CODE', _style: { width: '120px' }},
          { key: 'NAME', label: 'NAME', _style: { width: 'auto' }},
          { key: 'PROBE_ID', label: 'PROBE_ID', _style: { width: '120px' }},
          { key: 'CAPACITY', label: 'CAPACITY(L)', _style: { width: '140px' } },
          { key: 'CALC', label: 'CALC CAPACITY(L)', _style: { width: '140px' } },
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
            <td>{/*
              <CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />*/}
            </td>
          ),
          CAPACITY: (item) => <td>{formatNumber(item.CAPACITY)}</td>,
          CALC: (item) => {
            const a = parseFloat(item.HORIZONTAL);
            const b = parseFloat(item.VERTICAL);
            const l = parseFloat(item.LENGTH);
            if (isNaN(a) || isNaN(b) || isNaN(l)) return <td>-</td>;

              const calcValue = Math.PI * a * b * l / 4_000_000;
              return <td>{formatNumber(calcValue)}</td>;
          },
          COMP_OIL: (item) => <td>{formatNumber(item.COMP_OIL, true)}</td>,
          COMP_WATER: (item) => <td>{formatNumber(item.COMP_WATER, true)}</td>,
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT TANK</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
<div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '200px' , marginRight: '-30px' }} placeholder="กรอก CODE" />
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK_NAME :</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '245px' }} placeholder="กรอกชื่อแทงค์"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CTL_CODE :</CFormLabel>
              <CFormSelect value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก CTL</option>
                  <option value="CTL01">CTL01</option>
                  <option value="CTL02">CTL02</option>
                  <option value="CTL03">CTL03</option>
                  <option value="CTL04">CTL04</option>
                  <option value="CTL05">CTL05</option>
                  <option value="CTL06">CTL06</option>
                  <option value="CTL07">CTL07</option>
                  <option value="CTL08">CTL08</option>
                  <option value="CTL09">CTL09</option>
                  <option value="CTL10">CTL10</option>
                  <option value="CTL11">CTL11</option>
                  <option value="CTL12">CTL12</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PROBE_ID :</CFormLabel>
              <CFormSelect value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '260px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก Probe</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                  <option value="11">11</option>
                  <option value="12">12</option>
                  <option value="13">13</option>
                  <option value="14">14</option>
                  <option value="15">15</option>
                  <option value="16">16</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CAPACITY (L) :</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="กรอกความจุ"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK TYPE :</CFormLabel>
              <CFormSelect value={tankType} onChange={(e) => setTankType(e.target.value)} style={{ width: '255px' }} >
                  <option value="แทงค์แนวนอน">แทงค์แนวนอน</option>
                  <option value="แทงค์แนวตั้ง">แทงค์แนวตั้ง</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VERTICAL (MM) :</CFormLabel>
              <CFormInput type="text" value={vertical} onChange={(e) => setVertical(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="เส้นผ่านศูนย์กลางแนวตั้ง"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>HORIZONTAL (MM) :</CFormLabel>
              <CFormInput type="text" value={horizontal} onChange={(e) => setHorizontal(e.target.value)} style={{ width: '200px' }} placeholder="เส้นผ่านศูนย์กลางแนวนอน"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK LENGTH (MM) :</CFormLabel>
              <CFormInput type="text" value={length} onChange={(e) => setLength(e.target.value)} style={{ width: '200px' }} placeholder="ความยาวแทงค์"/>
              <CFormLabel style={{ width: '163px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>Calc_CAPACITY (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(calc)} onChange={(e) => setCalc(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันจากระบบ" disabled={true}/>

              </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_OIL (MM) :</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '200px' , marginRight: '15px'}} placeholder="ความสูงน้ำมัน"/>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_WATER (MM) :</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '185px' }} placeholder="ความสูงน้ำ"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>HIGH_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={highAlarm} onChange={(e) => setHighAlarm(e.target.value)} style={{ width: '200px', marginRight: '10px'  }} placeholder="เตือนน้ำมันเกิน"/>
              <CFormLabel style={{ width: '135px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>HIGH_ALERT (L) :</CFormLabel>
              <CFormInput type="text" value={highAlert} onChange={(e) => setHighAlert(e.target.value)} style={{ width: '220px' }} placeholder="เตือนน้ำมันสูง"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>LOW_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '200px' , marginRight: '-12px'  }} placeholder="เตือนน้ำมันน้อยเกิน"/>
              <CFormLabel style={{ width: '220px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>WATER_HIGH_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={waterHighAlarm} onChange={(e) => setWaterHighAlarm(e.target.value)} style={{ width: '150px' }} placeholder="เตือนน้ำเริ่มสูง"/>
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
