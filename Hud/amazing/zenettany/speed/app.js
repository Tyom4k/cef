let state = {
    speed: 0,
    maxSpeed: 300,
    fuelValue: 100,
    fuelCapacity: 100,
    strength: 1000,
    mileage: null,
};

const speedValue = document.querySelector('.speed-value');
const mileageValue = document.querySelector('.mileage-value');
const arrowAnchor = document.querySelector('.arrow__anchor');
const indicators = document.querySelectorAll('.scale__indicators .indicator');
const fuelBar = document.querySelector('.fuel-bar .bar');
const strengthBar = document.querySelector('.strength-bar .bar');

function map(value, inMin, inMax, outMin, outMax) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

function drawCircleProgressBar(canvas, progress, angle, strokeWidth, strokeColor, progressColor, clockwise = false) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const startAngle = Math.PI * 1.5;
    const maxAngle = (Math.PI * 2 * angle) / 360;
    const progressAngle = (maxAngle * progress) / 100;

    ctx.clearRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(center, center, radius, startAngle, startAngle + maxAngle, clockwise);
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(center, center, radius, startAngle, startAngle + progressAngle, clockwise);
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = progressColor;
    ctx.stroke();
}

function updateSpeedometer() {
    speedValue.textContent = Math.round(state.speed);

    mileageValue.textContent = state.mileage === null ? '—' : String(Math.round(state.mileage)).padStart(6, '0');

    const rotation = map(state.speed, 0, state.maxSpeed, 0, 158);
    arrowAnchor.style.transform = `rotate(${rotation}deg)`;

    const step = state.maxSpeed / 24;
    const fullIndicators = Math.floor(state.speed / step) - 1;
    const partialIndicator = (state.speed % step) / step;
    indicators.forEach((indicator, index) => {
        if (index <= fullIndicators) {
            indicator.style.opacity = 1;
        } else if (index === fullIndicators + 1) {
            indicator.style.opacity = partialIndicator;
        } else {
            indicator.style.opacity = 0;
        }
    });

    const fuelProgress = (state.fuelValue / state.fuelCapacity) * 100;
    drawCircleProgressBar(fuelBar, fuelProgress, 48, 5, 'rgba(255, 255, 255, 0.3)', '#F3BE00', false);

    const strengthProgress = map(state.strength, 0, 1000, 0, 100);
    drawCircleProgressBar(strengthBar, strengthProgress, 32, 5, 'rgba(255, 255, 255, 0.3)', '#FFFFFF', false);

}
updateSpeedometer();

function updateBar(type, value) {
    if (type === 'fuel') {
        state.fuelValue = Math.max(0, Math.min(value, state.fuelCapacity));
        const fuelProgress = (state.fuelValue / state.fuelCapacity) * 100;
        drawCircleProgressBar(fuelBar, fuelProgress, 48, 5, 'rgba(255, 255, 255, 0.3)', '#F3BE00', false);
    } else if (type === 'strength') {
        state.strength = Math.max(0, Math.min(Number(value)||0, 1000));
        const strengthProgress = map(state.strength, 0, 1000, 0, 100);
        drawCircleProgressBar(strengthBar, strengthProgress, 32, 5, 'rgba(255, 255, 255, 0.3)', '#FFFFFF', false);
    }
}

function toggleSpeedometer(f) {
    const speedometer = document.querySelector('.speedometer');
    if (f == 1) {
        speedometer.style.display = 'block';
    } else {
        speedometer.style.display = 'none';
    }

}


cef.on("game:ToggleSpeedometer", (o) => {
    toggleSpeedometer(o);
});

cef.on("game:SetSpeedFuel", (o) => {
    updateBar('fuel', o);updateReadings();
});

cef.on("game:SetSpeedHealth", (o) => {
    updateBar('strength', o);updateReadings();
});

cef.on("game:SetSpeed", (o) => {
    state.speed = o;
    updateSpeedometer();
});

cef.on("game:SetSpeedMileage", (o) => {
    state.mileage = o;
    updateSpeedometer();
});

cef.on("game:SetSpeedEngine", (o) => {
    const engineIndicator = document.querySelector('.engine-indicator .icon');
    engineIndicator.style.color = Number(o)===1 ? '#72e58b' : '#ffffff80'; engineIndicator.title = Number(o)===1 ? 'Двигатель включён' : 'Двигатель выключен';
    updateSpeedometer();
});

cef.on("game:SetSpeedDoors", (o) => {
    const doorsIndicator = document.querySelector('.doors-indicator .icon');
    doorsIndicator.style.color = Number(o)===1 ? '#ff6868' : '#72e58b'; doorsIndicator.title = Number(o)===1 ? 'Двери закрыты' : 'Двери открыты';
    updateSpeedometer();
});

cef.on("game:SetSpeedLights", (o) => {
    const headlightsIndicator = document.querySelector('.headlights-indicator .icon');
    headlightsIndicator.style.color = Number(o)===1 ? '#72e58b' : '#ffffff80'; headlightsIndicator.title = Number(o)===1 ? 'Фары включены' : 'Фары выключены';
    updateSpeedometer();
});

// Authoritative server fuel/health; no invented mileage or petrol for bicycles.
const readings=document.createElement('div');readings.className='vehicle-readings';
readings.innerHTML='<span class="reading-fuel"></span><span class="reading-health"></span>';
document.querySelector('.speedometer').appendChild(readings);
function updateReadings(){readings.querySelector('.reading-fuel').textContent=Math.round(state.fuelValue)+' л';readings.querySelector('.reading-health').textContent=Math.round(state.strength/10)+'%';}

cef.on('game:SetSpeedModel',model=>{document.querySelector('.speedometer').classList.toggle('dray-bicycle',[481,509,510].includes(Number(model)));});
updateReadings();

cef.on('game:SetSpeedStage',value=>{
 const level=Math.max(0,Math.min(3,Math.trunc(Number(value)||0)));
 const indicator=document.querySelector('.staging-indicator');if(!indicator)return;
 const text=indicator.querySelector('.stage');if(text){text.textContent=level?String(level):'';text.style.opacity=level?'1':'0';}
 indicator.setAttribute('aria-label','Stage '+level);indicator.title='Stage '+level;
 const icon=indicator.querySelector('.icon');if(icon){icon.style.background='none';icon.style.color=level&&text?getComputedStyle(text).color:'#ffffff80';}
});
