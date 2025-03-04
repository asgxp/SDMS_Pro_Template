import React, { useState } from 'react'
import { CButton, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle } from '@coreui/react-pro'

const ModalLongContent = ({ buttonText, title, content, closeText, saveText }) => {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <CButton color="primary" onClick={() => setVisible(true)}>
        {buttonText}
      </CButton>
      <CModal
        alignment="center"
        scrollable
        visible={visible}
        onClose={() => setVisible(false)}
        aria-labelledby="VerticallyCentered"
      >
        <CModalHeader>
          <CModalTitle id="VerticallyCentered">{title}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {content}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            {closeText}
          </CButton>
          <CButton color="primary">{saveText}</CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default ModalLongContent