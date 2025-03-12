import React from 'react';
import { CCol, CMultiSelect } from '@coreui/react-pro';


const MultiSelect = ({ options, selectedValues, onChange }) => {
    const updatedOptions = options.map(option => ({
        ...option,
        selected: selectedValues.includes(option.value),
    }));

    return (
        <CCol md={7}>
            <CMultiSelect
                options={updatedOptions}
                selectionType="tags"
                value={selectedValues}
                onChange={onChange}
            />
        </CCol>
    );
};

export default MultiSelect;