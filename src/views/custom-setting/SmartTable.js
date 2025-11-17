import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilBeaker, cilSettings } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'



const SmartTable = () => {

  const JobIDNewOptions = [
    { value: 0, label: "Do not prefix with branch code" },
    { value: 1, label: "Prefix with branch code" },
  ];

  const JobIDNewYearOptions = [
    { value: 0, label: "Do not prefix with year digits" },
    { value: 1, label: "Prefix with year digits" },
  ];

  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(true);
  const [systemData, setSystemData] = useState(null);
  const [jobNew, setJobNew] = useState(1);
  const [jobNewYear, setJobNewYear] = useState(0);
  const [versions, setVersions] = useState('');
  const [editBy, setEditBy] = useState('')
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get('/api/Setting_System/1', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        });

        const apiData = response.data;
        console.log("API Data:", apiData);

        if (apiData) {
          setJobNew(apiData.JobIDNew ?? 1);
          setJobNewYear(apiData.JobIDNewYear ?? 0);
          setVersions(apiData.VersionDB || '');
          setSystemData(apiData);
        }
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);


  const addOrUpdateData = async () => {
    const config = {
      method: 'patch',
      url: '/api/Setting_System/1',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
      },
      data: {
        //id: systemData?.id,
        JobIDNew: jobNew,
        JobIDNewYear: jobNewYear,
        //VersionDB: versions,
      },
      withCredentials: true
    };

    try {
      const response = await axiosInstance.request(config);
      console.log("Save Response:", response.data);
      Swal.fire({
        icon: "success",
        title: "Data saved successfully",
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Save error:", error);
      // alert("Failed to save settings.");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        "An unexpected error occurred");
    }
  };


  return (
    <CRow>
      <CCol>
        <CCard className="mb-4" style={{ width: '600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilSettings} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>SETTING</strong>
          </CCardHeader>

          <CCardBody>
            <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', marginTop: '30px' }}>
                <CFormLabel style={{ width: '190px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FUEL PREFIX (BRANCH) :</CFormLabel>
                <CFormSelect value={jobNew} onChange={(e) => setJobNew(Number(e.target.value))} style={{ width: '265px' }}>
                  <option value="" disabled>Select branch code prefix option</option>
                  {JobIDNewOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </CFormSelect>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '190px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FUEL PREFIX (YEAR) :</CFormLabel>
                <CFormSelect value={jobNewYear} onChange={(e) => setJobNewYear(Number(e.target.value))} style={{ width: '265px' }}>
                  <option value="" disabled>Select year code prefix option</option>
                  {JobIDNewYearOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </CFormSelect>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'center', marginRight: '0px', fontWeight: '500' }}>VERSIONS :</CFormLabel>
                <CFormInput type="text" value={versions} onChange={(e) => setVersions(e.target.value)} style={{ width: '90px', marginLeft: '0px' }} placeholder='Enter Version' readOnly />
              </div>


            </CForm>
            <CModalFooter className="d-flex justify-content-end" style={{ marginTop: '20px' }}>
              <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={() => {
                if (user?.LEVEL?.Setting_System?.includes('E')) {
                  addOrUpdateData();
                } else {
                  alert('You do not have permission to edit this information');
                }
              }}>
                <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
              </CButton>
            </CModalFooter>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default SmartTable;