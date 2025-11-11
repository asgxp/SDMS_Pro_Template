import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { CookiesProvider } from 'react-cookie';
import 'core-js'

import { Liquid } from '@ant-design/plots';

import App from './App'
import store from './store'
import './scss/style.scss'
import './scss/fontsGoogleapisRoboto.scss'
import './i18n'


// import { ChartComponent, SeriesCollectionDirective, SeriesDirective, Inject, Legend, DateTime, Tooltip, DataLabel, LineSeries, Crosshair } from '@syncfusion/ej2-react-charts';
// import { trackData } from './_datasource';
// function App() {
//   const primaryxAxis = {
//     title: 'Years', minimum: new Date(2000, 1, 1),
//     maximum: new Date(2006, 2, 11), intervalType: 'Years', valueType: 'DateTime'
//   };
//   const primaryyAxis = { crosshairTooltip: { enable: true, fill: 'green' } };
//   const crosshair = { enable: true, lineType: 'Vertical' };
//   const marker = { visible: true };
//   const tooltip = { enable: true, shared: true, format: '${series.name} : ${point.x} : ${point.y}' };
//   return <ChartComponent id='charts' primaryXAxis={primaryxAxis} crosshair={crosshair} tooltip={tooltip} title='Average Sales per Person'>
//     <Inject services={[LineSeries, Legend, Tooltip, DataLabel, Crosshair, DateTime]} />
//     <SeriesCollectionDirective>
//       <SeriesDirective dataSource={trackData} xName='x' yName='y' name='John' type='Line' width={2} marker={marker}>
//       </SeriesDirective>
//       <SeriesDirective dataSource={trackData} xName='x' yName='y1' name='Andrew' type='Line' width={2} marker={marker}></SeriesDirective>
//       <SeriesDirective dataSource={trackData} xName='x' yName='y2' name='Thomas' type='Line' width={2} marker={marker}></SeriesDirective>
//       <SeriesDirective dataSource={trackData} xName='x' yName='y3' name='Mark' type='Line' width={2} marker={marker}></SeriesDirective>
//       <SeriesDirective dataSource={trackData} xName='x' yName='y4' name='William' type='Line' width={2} marker={marker}></SeriesDirective>
//     </SeriesCollectionDirective>
//   </ChartComponent>;
// }
// ;

const DemoLiquid = () => {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPercent(prev => {
        if (prev >= 1) {
          return 0; // ถ้าถึง 1 แล้ว กลับไป 0
        }
        return +(prev + 0.05).toFixed(2); // เพิ่มทีละ 0.1
      });
    }, 1000); // ทุก 1 วินาที

    return () => clearInterval(interval); // cleanup
  }, []);

  const config = {
    percent,
    width: 150,
    height: 150,
    style: {
      outlineBorder: 4,
      outlineDistance: 8,
      waveLength: 128,
    },
  };

  return <Liquid {...config} />;
};


// createRoot(document.getElementById('root')).render(<DemoLiquid />);

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <CookiesProvider >
      <App />
    </CookiesProvider>
  </Provider>
)
