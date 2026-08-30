// ═══════════════════════════════════════════════════════════════
// PDF Report Generator using jsPDF
// ═══════════════════════════════════════════════════════════════

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CalculatorState, CoolingModuleResults } from '../types';
import { KW_TO_HP } from '../constants/defaults';

interface ProjectInfo {
  projectName: string;
  projectNumber: string;
  engineer: string;
  date: string;
  revision: string;
}

export function generateReport(
  state: CalculatorState,
  results: CoolingModuleResults,
  projectInfo: ProjectInfo
) {
  const doc = new jsPDF();
  let y = 15;

  const addTitle = (text: string) => {
    y += 8;
    doc.setFontSize(14);
    doc.setTextColor(0, 102, 153);
    doc.text(text, 14, y);
    y += 2;
    doc.setDrawColor(0, 153, 204);
    doc.line(14, y, 196, y);
    y += 6;
  };

  const addSubtitle = (text: string) => {
    y += 4;
    doc.setFontSize(11);
    doc.setTextColor(51, 51, 51);
    doc.text(text, 14, y);
    y += 4;
  };

  const addLine = (label: string, value: string) => {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(label, 16, y);
    doc.setTextColor(0, 0, 0);
    doc.text(value, 100, y);
    y += 5;
  };

  const checkPage = () => {
    if (y > 270) {
      doc.addPage();
      y = 15;
    }
  };

  // ── Header ────────────────────────────
  doc.setFontSize(18);
  doc.setTextColor(0, 51, 102);
  doc.text('TRUCK COOLING MODULE DESIGN REPORT', 14, y);
  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(180, 0, 0);
  doc.text('PRELIMINARY CALCULATION — NOT A SUBSTITUTE FOR ENGINE/VEHICLE THERMAL VALIDATION', 14, y);
  y += 4;
  doc.setDrawColor(0, 102, 153);
  doc.setLineWidth(0.5);
  doc.line(14, y, 196, y);
  y += 2;

  // ── 1. Project Information ────────────
  addTitle('1. Project Information');
  addLine('Project Name:', projectInfo.projectName);
  addLine('Project Number:', projectInfo.projectNumber);
  addLine('Engineer:', projectInfo.engineer || '—');
  addLine('Date:', projectInfo.date);
  addLine('Revision:', projectInfo.revision);
  addLine('Design Level:', results.designLevel.toUpperCase());

  // ── 2. Vehicle Specification ──────────
  checkPage();
  addTitle('2. Vehicle Specification');
  addLine('Vehicle Type:', state.vehicle.vehicleType);
  addLine('GVW:', `${state.vehicle.gvw.toLocaleString()} kg`);
  addLine('Payload:', `${state.vehicle.payload.toLocaleString()} kg`);
  addLine('Dimensions:', `${state.vehicle.length}×${state.vehicle.width}×${state.vehicle.height} mm`);
  addLine('Max Speed:', `${state.vehicle.maxSpeed} km/h`);
  addLine('Duty Cycle:', state.vehicle.dutyCycle);
  addLine('Max Grade:', `${state.vehicle.maxGrade}%`);

  // ── 3. Engine Specification ───────────
  checkPage();
  addTitle('3. Engine Specification');
  addLine('Engine Type:', state.engine.engineType);
  addLine('Max Power:', `${state.engine.maxPower} kW (${(state.engine.maxPower * KW_TO_HP).toFixed(0)} HP)`);
  addLine('Rated Speed:', `${state.engine.ratedSpeed} RPM`);
  addLine('Max Torque:', `${state.engine.maxTorque} Nm @ ${state.engine.maxTorqueSpeed} RPM`);
  addLine('Displacement:', `${state.engine.displacement} L`);
  addLine('Cylinders:', `${state.engine.cylinders}`);
  addLine('Aspiration:', state.engine.aspiration);
  addLine('Efficiency:', `${state.engine.efficiency}%`);

  // ── 4. Environmental Conditions ───────
  checkPage();
  addTitle('4. Environmental Conditions');
  addLine('Design Ambient:', `${state.environment.ambientTemp} °C`);
  addLine('Max Ambient:', `${state.environment.maxAmbientTemp} °C`);
  addLine('Altitude:', `${state.environment.altitude} m`);
  addLine('Vehicle Speed:', `${state.environment.vehicleSpeed} km/h`);
  addLine('Air Density:', `${results.airSide.airDensity.toFixed(3)} kg/m³`);

  // ── 5. Heat Load Calculation ──────────
  checkPage();
  addTitle('5. Heat Load Calculation');
  addSubtitle('Energy balance and waste heat distribution');
  addLine('Fuel Energy Input:', `${results.heatRejection.fuelPower.toFixed(1)} kW`);
  addLine('Total Waste Heat:', `${results.heatRejection.wasteHeat.toFixed(1)} kW`);
  addLine('Radiator Heat Rejection:', `${results.heatRejection.radiatorHeatRejection.toFixed(1)} kW`);
  addLine('K_rad Factor:', `${results.heatRejection.kRad.toFixed(2)}`);
  addLine('Method:', state.engine.heatRejectionMethod);

  // ── 6. Radiator Calculation ───────────
  checkPage();
  addTitle('6. Radiator Calculation');
  addSubtitle('Core geometry and thermal performance');
  addLine('Core Size:', `${state.radiator.coreWidth}×${state.radiator.coreHeight}×${state.radiator.coreThickness} mm`);
  addLine('Tube Rows:', `${state.radiator.tubeRows}`);
  addLine('Fin Type:', state.radiator.finType);
  addLine('LMTD:', `${results.radiatorSizing.lmtd.toFixed(1)} °C`);
  addLine('Overall U:', `${results.radiatorSizing.overallU} W/(m²·K)`);
  addLine('Calculated Capacity:', `${results.radiatorSizing.calculatedHeatRejection.toFixed(1)} kW`);

  // ── 7. Coolant Flow ───────────────────
  checkPage();
  addTitle('7. Coolant Flow Calculation');
  addLine('Mass Flow:', `${results.coolantFlow.massFlow.toFixed(3)} kg/s`);
  addLine('Volumetric Flow:', `${results.coolantFlow.volumetricFlow.toFixed(1)} L/min`);
  addLine('Coolant Velocity:', `${results.coolantFlow.velocity.toFixed(2)} m/s`);
  addLine('Coolant Type:', state.coolant.coolantType);
  addLine('Coolant ΔT:', `${Math.abs(state.coolant.outletTemp - state.coolant.inletTemp)} °C`);

  // ── 8. Airflow ────────────────────────
  checkPage();
  addTitle('8. Airflow Calculation');
  addLine('Air Mass Flow:', `${results.airSide.airMassFlow.toFixed(3)} kg/s`);
  addLine('Air Volumetric Flow:', `${results.airSide.airVolumetricFlow.toFixed(0)} m³/h`);
  addLine('Air Velocity:', `${results.airSide.airVelocity.toFixed(1)} m/s`);
  addLine('Frontal Area:', `${results.airSide.frontalArea.toFixed(3)} m²`);

  // ── 9. Fan Calculation ────────────────
  checkPage();
  addTitle('9. Fan Calculation');
  addLine('Fan Type:', state.fan.fanType);
  addLine('Fan Diameter:', `${results.fan.fanDiameter} mm`);
  addLine('Fan Speed:', `${results.fan.fanRPM} RPM`);
  addLine('Fan Pressure:', `${results.fan.fanPressure.toFixed(0)} Pa`);
  addLine('Shaft Power:', `${results.fan.shaftPower.toFixed(2)} kW`);
  addLine('Motor Power:', `${results.fan.motorPower.toFixed(2)} kW`);
  addLine('Quantity:', `${results.fan.recommendedQuantity}`);

  // ── 10. CAC ───────────────────────────
  if (state.cac.enabled) {
    checkPage();
    addTitle('10. Charge Air Cooler');
    addLine('Heat Rejection:', `${results.cac.heatRejection.toFixed(1)} kW`);
    addLine('Effectiveness:', `${(results.cac.effectiveness * 100).toFixed(0)}%`);
    addLine('Outlet Temperature:', `${results.cac.outletTemp.toFixed(1)} °C`);
    addLine('Pressure Drop:', `${results.cac.pressureDrop.toFixed(1)} kPa`);
    addLine('Core Size:', results.cac.coreSize);
  }

  // ── 11. Pressure Drop ─────────────────
  checkPage();
  addTitle('11. Pressure Drop Summary');
  addLine('Radiator Coolant:', `${results.pressureDrop.radiatorCoolant.toFixed(1)} kPa`);
  addLine('Radiator Air:', `${results.pressureDrop.radiatorAir.toFixed(0)} Pa`);
  addLine('CAC Air:', `${results.pressureDrop.cacAir.toFixed(0)} Pa`);
  addLine('Total Module Air:', `${results.pressureDrop.totalModuleAir.toFixed(0)} Pa`);

  // ── 12. Thermal Margin ────────────────
  checkPage();
  addTitle('12. Thermal Margin');
  addSubtitle('Safety factor assessment');
  addLine('Required Capacity:', `${results.thermalMargin.requiredCapacity.toFixed(1)} kW`);
  addLine('Available Capacity:', `${results.thermalMargin.availableCapacity.toFixed(1)} kW`);
  addLine('Thermal Margin:', `${results.thermalMargin.margin.toFixed(1)}%`);
  addLine('Status:', results.thermalMargin.status.toUpperCase());
  y += 2;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(results.thermalMargin.message, 16, y, { maxWidth: 170 });
  y += 8;

  // ── 13. Validation ────────────────────
  checkPage();
  addTitle('13. Design Validation');

  const tableData = results.validationChecks.map(c => [
    c.status === 'pass' ? 'PASS' : c.status === 'warning' ? 'WARN' : 'FAIL',
    c.name,
    `${c.value} ${c.unit}`,
    `${c.limit} ${c.unit}`,
    c.message,
  ]);

  autoTable(doc, {
    startY: y,
    head: [['Status', 'Check', 'Value', 'Limit', 'Comment']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [0, 102, 153], fontSize: 7 },
    bodyStyles: { fontSize: 7 },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 30 },
      4: { cellWidth: 55 },
    },
    didParseCell: function (data) {
      if (data.column.index === 0 && data.section === 'body') {
        const text = data.cell.raw as string;
        if (text === 'FAIL') data.cell.styles.textColor = [200, 0, 0];
        if (text === 'WARN') data.cell.styles.textColor = [200, 150, 0];
        if (text === 'PASS') data.cell.styles.textColor = [0, 150, 0];
      }
    },
  });

  // ── 14. Worst Case ────────────────────
  y = (doc as any).lastAutoTable?.finalY + 10 || y + 50;
  checkPage();
  if (results.worstCase) {
    addTitle('14. Worst-Case Operating Condition');
    addLine('Case:', results.worstCase.name);
    addLine('Ambient:', `${results.worstCase.ambientTemp} °C`);
    addLine('Altitude:', `${results.worstCase.altitude} m`);
    addLine('Vehicle Speed:', `${results.worstCase.vehicleSpeed} km/h`);
    addLine('Engine Load:', `${results.worstCase.engineLoad}%`);
  }

  // ── Footer on every page ──────────────
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(`${projectInfo.projectName} | ${projectInfo.projectNumber} | Rev ${projectInfo.revision}`, 14, 287);
    doc.text(`Page ${i} of ${pages}`, 180, 287);
    doc.text('PRELIMINARY CALCULATION', 85, 287);
  }

  doc.save(`${projectInfo.projectNumber}_Cooling_Module_Report.pdf`);
}
