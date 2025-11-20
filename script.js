// Estado de la aplicacion
const state = {
    stock1: 200,
    stock2: 250,
    currentStock1: 200,
    currentStock2: 250,
    totalPatients: 0,
    med1Patients: 0,
    med2Patients: 0,
    history: [],
    isFinished: false
};

// Elementos del DOM
const elements = {
    stock1: document.getElementById('stock1'),
    stock2: document.getElementById('stock2'),
    systolic: document.getElementById('systolic'),
    diastolic: document.getElementById('diastolic'),
    btnUpdateStock: document.getElementById('btnUpdateStock'),
    btnProcessPatient: document.getElementById('btnProcessPatient'),
    alertFinished: document.getElementById('alertFinished'),
    currentStock1: document.getElementById('currentStock1'),
    currentStock2: document.getElementById('currentStock2'),
    totalPatients: document.getElementById('totalPatients'),
    med1Patients: document.getElementById('med1Patients'),
    med1Percentage: document.getElementById('med1Percentage'),
    med2Patients: document.getElementById('med2Patients'),
    med2Percentage: document.getElementById('med2Percentage'),
    historySection: document.getElementById('historySection'),
    historyBody: document.getElementById('historyBody')
};

// Funcion para clasificar paciente
function categorizePatient(sys, dia) {
    // Hipotension
    if (sys < 69 && dia < 48) {
        return { category: 'hipotension', medication: 2, doses: 6 };
    }
    
    // Optima
    if (sys >= 69 && sys < 98 && dia >= 48 && dia < 66) {
        return { category: 'Optima', medication: 0, doses: 0 };
    }
    
    // Comun
    if (sys >= 98 && sys < 143 && dia >= 66 && dia < 92) {
        return { category: 'Comun', medication: 0, doses: 0 };
    }
    
    // Pre HTA
    if (sys >= 143 && sys < 177 && dia >= 92 && dia < 124) {
        return { category: 'Pre HTA', medication: 1, doses: 6 };
    }
    
    // HTAG1
    if (sys >= 177 && sys < 198 && dia >= 124 && dia < 142) {
        return { category: 'HTAG1', medication: 1, doses: 10 };
    }
    
    // HTAG2
    if (sys >= 198 && sys < 246 && dia >= 142 && dia < 169) {
        return { category: 'HTAG2', medication: 1, doses: 18 };
    }
    
    // HTAG3
    if (sys >= 246 && dia >= 169) {
        return { category: 'HTAG3', medication: 1, doses: 35 };
    }
    
    // HTASS
    if (sys >= 162 && dia < 86) {
        return { category: 'HTASS', medication: 1, doses: 17 };
    }
    
    // No categorizado
    return { category: 'No categorizado', medication: 0, doses: 0 };
}

// Actualizar visualizacion
function updateDisplay() {
    elements.currentStock1.textContent = state.currentStock1;
    elements.currentStock2.textContent = state.currentStock2;
    elements.totalPatients.textContent = state.totalPatients;
    elements.med1Patients.textContent = state.med1Patients;
    elements.med2Patients.textContent = state.med2Patients;
    
    // Calcular porcentajes
    const med1Percentage = state.totalPatients > 0 
        ? ((state.med1Patients / state.totalPatients) * 100).toFixed(2)
        : '0.00';
    const med2Percentage = state.totalPatients > 0 
        ? ((state.med2Patients / state.totalPatients) * 100).toFixed(2)
        : '0.00';
    
    elements.med1Percentage.textContent = med1Percentage + '%';
    elements.med2Percentage.textContent = med2Percentage + '%';
    
    // Actualizar historial
    updateHistory();
    
    // Controlar visibilidad de alerta
    if (state.isFinished) {
        elements.alertFinished.style.display = 'flex';
        elements.btnProcessPatient.disabled = true;
        elements.systolic.disabled = true;
        elements.diastolic.disabled = true;
    } else {
        elements.alertFinished.style.display = 'none';
        elements.btnProcessPatient.disabled = false;
        elements.systolic.disabled = false;
        elements.diastolic.disabled = false;
    }
    
    // Controlar inputs de stock
    if (state.totalPatients > 0) {
        elements.stock1.disabled = true;
        elements.stock2.disabled = true;
    } else {
        elements.stock1.disabled = false;
        elements.stock2.disabled = false;
    }
}

// Actualizar historial
function updateHistory() {
    if (state.history.length === 0) {
        elements.historySection.style.display = 'none';
        return;
    }
    
    elements.historySection.style.display = 'block';
    elements.historyBody.innerHTML = '';
    
    state.history.forEach((entry, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${entry.sys}</td>
            <td>${entry.dia}</td>
            <td>${entry.category}</td>
            <td>${entry.medication || '-'}</td>
            <td>${entry.doses}</td>
        `;
        elements.historyBody.appendChild(row);
    });
}

// Actualizar existencias
function updateStock() {
    state.stock1 = parseInt(elements.stock1.value) || 0;
    state.stock2 = parseInt(elements.stock2.value) || 0;
    state.currentStock1 = state.stock1;
    state.currentStock2 = state.stock2;
    state.totalPatients = 0;
    state.med1Patients = 0;
    state.med2Patients = 0;
    state.history = [];
    state.isFinished = false;
    
    updateDisplay();
}

// Procesar paciente
function processPatient() {
    if (state.isFinished) {
        alert('Ya se agotaron las existencias de uno de los medicamentos');
        return;
    }
    
    const sys = parseInt(elements.systolic.value);
    const dia = parseInt(elements.diastolic.value);
    
    if (isNaN(sys) || isNaN(dia)) {
        alert('Por favor ingrese valores validos para la presion');
        return;
    }
    
    const classification = categorizePatient(sys, dia);
    let medicationDelivered = false;
    
    // Verificar si hay medicamento disponible
    if (classification.medication === 1) {
        if (state.currentStock1 >= classification.doses) {
            state.currentStock1 -= classification.doses;
            state.med1Patients++;
            medicationDelivered = true;
        } else {
            state.isFinished = true;
            updateDisplay();
            return;
        }
    } else if (classification.medication === 2) {
        if (state.currentStock2 >= classification.doses) {
            state.currentStock2 -= classification.doses;
            state.med2Patients++;
            medicationDelivered = true;
        } else {
            state.isFinished = true;
            updateDisplay();
            return;
        }
    }
    
    // Incrementar contador de pacientes
    state.totalPatients++;
    
    // Agregar al historial
    state.history.push({
        sys: sys,
        dia: dia,
        category: classification.category,
        medication: classification.medication,
        doses: medicationDelivered ? classification.doses : 0
    });
    
    // Verificar si quedan existencias minimas
    if (state.currentStock1 < 6 || state.currentStock2 < 6) {
        state.isFinished = true;
    }
    
    // Limpiar inputs
    elements.systolic.value = '';
    elements.diastolic.value = '';
    
    // Actualizar visualizacion
    updateDisplay();
}

// Event Listeners
elements.btnUpdateStock.addEventListener('click', updateStock);
elements.btnProcessPatient.addEventListener('click', processPatient);

// Permitir procesar con Enter
elements.diastolic.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !state.isFinished) {
        processPatient();
    }
});

elements.systolic.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        elements.diastolic.focus();
    }
});

// Inicializar display
updateDisplay();