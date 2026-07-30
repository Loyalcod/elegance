/**
 * Elegance Energy Solutions - Interactive Solar & Inverter Sizing Calculator
 */

document.addEventListener('DOMContentLoaded', function() {
    initSolarCalculator();
});

function initSolarCalculator() {
    const calcForm = document.getElementById('solar-calculator-form');
    if (!calcForm) return;

    const propertyType = document.getElementById('calc-property-type');
    const dailyLoadInput = document.getElementById('calc-daily-load');
    const loadValueDisplay = document.getElementById('calc-load-val');
    const backupHoursInput = document.getElementById('calc-backup-hours');
    const backupValueDisplay = document.getElementById('calc-backup-val');

    // Result displays
    const resInverter = document.getElementById('res-inverter-size');
    const resBattery = document.getElementById('res-battery-bank');
    const resPanels = document.getElementById('res-panel-count');
    const resSavings = document.getElementById('res-monthly-savings');
    const btnApplyQuote = document.getElementById('btn-apply-quote-calc');

    function calculate() {
        const loadKw = parseFloat(dailyLoadInput.value) || 3.5;
        const backupHours = parseInt(backupHoursInput.value) || 8;
        const pType = propertyType.value;

        if (loadValueDisplay) loadValueDisplay.textContent = loadKw + ' kW';
        if (backupValueDisplay) backupValueDisplay.textContent = backupHours + ' Hours';

        // Sizing logic
        // Inverter kVA = Peak Load (kW) * 1.25 safety factor
        let inverterKva = loadKw * 1.25;
        let inverterText = '3.5 kVA Hybrid';
        if (inverterKva > 3.5 && inverterKva <= 5.5) inverterText = '5.5 kVA Hybrid SMS';
        else if (inverterKva > 5.5 && inverterKva <= 10) inverterText = '10 kVA Commercial Hybrid';
        else if (inverterKva > 10 && inverterKva <= 25) inverterText = '25 kVA 3-Phase Solar Inverter';
        else if (inverterKva > 25) inverterText = Math.ceil(inverterKva) + ' kVA Industrial BESS System';

        // Battery Energy Storage (kWh) = Load (kW) * Backup Hours / 0.85 Efficiency
        const batteryKwh = (loadKw * backupHours) / 0.85;
        const battery200AhCount = Math.ceil((batteryKwh * 1000) / (12 * 200 * 0.8)); // 80% DoD
        let batteryText = `${batteryKwh.toFixed(1)} kWh (${battery200AhCount}x 200Ah Lithium/Tubular Racks)`;

        // Solar Panels (kWp) = Daily Energy (kWh) / 4.5 peak sun hours in Nigeria
        const totalDailyKwh = loadKw * 12; // average 12h running
        const panelKw = (totalDailyKwh / 4.5) * 1.15;
        const panelCount550W = Math.ceil((panelKw * 1000) / 550);
        let panelText = `${panelKw.toFixed(1)} kWp (${panelCount550W}x 550W Mono PERC Panels)`;

        // Estimated Monthly Savings in NGN (assuming generator fuel savings @ ₦1,200/L or Grid Band A tariff)
        const monthlyFuelSavedKwh = loadKw * backupHours * 30;
        const estimatedNairaSavings = Math.round(monthlyFuelSavedKwh * 210); // ~₦210 per kWh generator equivalent cost
        const formattedSavings = '₦' + estimatedNairaSavings.toLocaleString('en-NG');

        // Update DOM
        if (resInverter) resInverter.textContent = inverterText;
        if (resBattery) resBattery.textContent = batteryText;
        if (resPanels) resPanels.textContent = panelText;
        if (resSavings) resSavings.textContent = formattedSavings + ' / month';

        // Attach calculated specs to quote button
        if (btnApplyQuote) {
            btnApplyQuote.dataset.quoteSummary = `Property: ${pType.toUpperCase()} | Load: ${loadKw}kW | Backup: ${backupHours}h | Recommended System: ${inverterText}, ${batteryText}, ${panelText}`;
        }
    }

    if (dailyLoadInput) dailyLoadInput.addEventListener('input', calculate);
    if (backupHoursInput) backupHoursInput.addEventListener('input', calculate);
    if (propertyType) propertyType.addEventListener('change', calculate);

    // Initial calculation
    calculate();

    if (btnApplyQuote) {
        btnApplyQuote.addEventListener('click', function(e) {
            e.preventDefault();
            const summary = this.dataset.quoteSummary || '';
            const quoteMsgBox = document.getElementById('quote_message');
            if (quoteMsgBox) {
                quoteMsgBox.value = `Hello Elegance Energy, I calculated my solar requirements on your site:\n\n${summary}\n\nPlease send me a detailed estimate and site inspection schedule.`;
            }
            
            // Scroll to contact form or open quote modal
            const contactSection = document.getElementById('section-contact') || document.getElementById('quote-modal');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}
