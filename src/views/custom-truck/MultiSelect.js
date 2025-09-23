import React from 'react';
import { CCol, CMultiSelect } from '@coreui/react-pro';


const MultiSelect = ({ options, selectedValues, onChange }) => {
    const updatedOptions = options.map(option => ({
        ...option,
        selected: selectedValues.some(v => v.value === option.value),
    }));

    return (
        <CMultiSelect
            options={updatedOptions}
            selectionType="tags"
            value={selectedValues}
            onChange={onChange}
        />
    );
};

export default MultiSelect;
