import React from 'react'
import { CCard, CCardBody, CCardHeader, CCol, CRow } from '@coreui/react-pro'
import { DocsComponents, DocsExample } from 'src/components'

import SmartTableSelectableExample from './SmartTableSelectableExample'

const SmartTable = () => {
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader style={{backgroundColor : 'blue', color : 'white'}}>
            <strong>DEPARTMENT</strong>
          </CCardHeader>
          <CCardBody>
              <SmartTableSelectableExample />
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default SmartTable
