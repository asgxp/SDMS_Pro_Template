import { useState } from 'react';
import { CCardBody, CSmartTable } from '@coreui/react-pro';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { t } = useTranslation()
  const [selected, setSelected] = useState([]);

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

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'CODE', label: t('CODE'), _style: { width: '80px' } },
          { key: 'BRANCH', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'TANK', label: t('TANK'), _style: { width: '200px' } },
          { key: 'SUPPLIER', label: t('SUPPLIER'), _style: { width: 'auto' } },
          { key: 'START', label: t('DATE START'), _style: { width: '170px' } },
          { key: 'END', label: t('DATE END'), _style: { width: '170px' } },
          { key: 'VOL_START', label: t('VOL START(L)'), _style: { width: '110px' } },
          { key: 'VOL_END', label: t('VOL END(L)'), _style: { width: '90px' } },
          { key: 'ACTUAL_VOL', label: t('ACTUAL VOL (L)'), _style: { width: '95px' } },
          { key: 'VOLUME', label: t('ORDER VOL (L)'), _style: { width: '95px' } },
          { key: 'DIFF_VOL', label: t('DIFF (L)'), _style: { width: '100px' } },
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          ACTUAL_VOL: (item) => {
            const start = parseFloat(item.VOL_START) || 0;
            const end = parseFloat(item.VOL_END) || 0;
            const actual = end - start;
            return (
              <td>
                {formatNumber(Math.abs(actual))}
              </td>
            );
          },
          select: (item) => (
            <td></td>
          ),
          VOL_START: (item) => <td>{formatNumber(item.VOL_START)}</td>,
          VOL_END: (item) => <td>{formatNumber(item.VOL_END)}</td>,
          VOLUME: (item) => <td>{formatNumber(item.VOLUME)}</td>,
          DIFF_VOL: (item) => {
            const start = parseFloat(item.VOL_START) || 0;
            const end = parseFloat(item.VOL_END) || 0;
            const volume = parseFloat(item.VOLUME) || 0;
            const actual = end - start;
            const diff = actual - volume;
            return (
              <td style={{ color: diff >= 0 ? 'green' : 'red' }}>
                {formatNumber(Math.abs(diff))}
              </td>
            )
          },
        }}
        tableProps={{ hover: true }}
      />
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
