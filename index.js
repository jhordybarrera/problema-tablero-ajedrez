window.addEventListener('DOMContentLoaded', () => {
    const cantidadCasillas = 64;
    const board = document.querySelector('#board');
    const selectedSquareOutput = document.querySelector('#selected-square');
    const individualValueOutput = document.querySelector('#individual-value');
    const accumulatedValueOutput = document.querySelector('#accumulated-value');
    const chart = document.querySelector('#growth-chart');
    const fragmento = document.createDocumentFragment();
    const valores = [];
    const acumulados = [];
    const numberFormatter = new Intl.NumberFormat('es-CO');
    let valorActual = 1n;
    let totalAcumulado = 0n;

    for (let index = 0; index < cantidadCasillas; index += 1) {
        const casilla = index + 1;

        if (index > 0) {
            valorActual *= 2n;
        }

        totalAcumulado += valorActual;
        valores.push(valorActual);
        acumulados.push(totalAcumulado);

        const fila = Math.floor(index / 8);
        const columna = index % 8;
        const pieza = document.createElement('button');

        pieza.type = 'button';
        pieza.className = `square ${(fila + columna) % 2 === 0 ? 'square--dark' : 'square--light'}`;
        pieza.dataset.square = casilla;
        pieza.dataset.value = valorActual.toString();
        pieza.dataset.total = totalAcumulado.toString();
        pieza.textContent = casilla.toString();
        pieza.setAttribute(
            'aria-label',
            `Casilla ${casilla}, valor ${numberFormatter.format(valorActual)}`
        );
        pieza.setAttribute('aria-pressed', 'false');

        fragmento.appendChild(pieza);
    }

    board.appendChild(fragmento);
    const chartScale = renderChart(chart, valores);

    const selectSquare = (squareNumber) => {
        const index = squareNumber - 1;
        const selectedButton = board.querySelector(`[data-square="${squareNumber}"]`);

        board.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        selectedButton.setAttribute('aria-pressed', 'true');
        selectedSquareOutput.textContent = squareNumber.toString();
        individualValueOutput.textContent = numberFormatter.format(valores[index]);
        accumulatedValueOutput.textContent = numberFormatter.format(acumulados[index]);
        updateChartSelection(chart, squareNumber, chartScale);
    };

    board.addEventListener('click', (event) => {
        const square = event.target.closest('[data-square]');

        if (square && board.contains(square)) {
            selectSquare(Number(square.dataset.square));
        }
    });

    selectSquare(10);
});

function createSvgElement(name, attributes = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);

    Object.entries(attributes).forEach(([attribute, value]) => {
        element.setAttribute(attribute, value);
    });

    return element;
}

function renderChart(chart, values) {
    const width = 760;
    const height = 340;
    const margin = { top: 20, right: 24, bottom: 52, left: 78 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const x = (index) => margin.left + (index / (values.length - 1)) * plotWidth;
    const y = (index) => margin.top + (1 - index / (values.length - 1)) * plotHeight;
    const grid = createSvgElement('g');
    const chartFill = createSvgElement('linearGradient', {
        id: 'chart-fill',
        x1: '0',
        x2: '0',
        y1: '0',
        y2: '1'
    });
    const definitions = createSvgElement('defs');

    chartFill.append(
        createSvgElement('stop', {
            offset: '0%',
            'stop-color': '#6eaa7f',
            'stop-opacity': '0.2'
        }),
        createSvgElement('stop', {
            offset: '100%',
            'stop-color': '#6eaa7f',
            'stop-opacity': '0.01'
        })
    );

    definitions.appendChild(chartFill);
    chart.appendChild(definitions);

    [0, 16, 32, 48, 63].forEach((exponent) => {
        const verticalPosition = margin.top + (1 - exponent / 63) * plotHeight;
        const valueLabel = exponent === 0 ? '1' : `2^${exponent}`;

        grid.append(
            createSvgElement('line', {
                class: 'chart-grid',
                x1: margin.left,
                x2: width - margin.right,
                y1: verticalPosition,
                y2: verticalPosition
            }),
            createSvgElement('text', {
                class: 'chart-axis',
                x: margin.left - 12,
                y: verticalPosition + 4,
                'text-anchor': 'end'
            })
        );
        grid.lastChild.textContent = valueLabel;
    });

    [0, 15, 31, 47, 63].forEach((index) => {
        const tick = createSvgElement('text', {
            class: 'chart-axis',
            x: x(index),
            y: height - margin.bottom + 22,
            'text-anchor': 'middle'
        });

        tick.textContent = (index + 1).toString();
        grid.appendChild(tick);
    });

    const axisTitle = createSvgElement('text', {
        class: 'chart-axis-title',
        x: margin.left + plotWidth / 2,
        y: height - 8,
        'text-anchor': 'middle'
    });
    axisTitle.textContent = 'Posición de la casilla';

    const yAxisTitle = createSvgElement('text', {
        class: 'chart-axis-title',
        transform: `translate(19 ${margin.top + plotHeight / 2}) rotate(-90)`,
        'text-anchor': 'middle'
    });
    yAxisTitle.textContent = 'Valor individual (escala log₂)';
    grid.append(axisTitle, yAxisTitle);
    chart.appendChild(grid);

    const points = values.map((_, index) => `${x(index)},${y(index)}`);
    const linePath = `M ${points.join(' L ')}`;
    const areaPath = `${linePath} L ${x(values.length - 1)},${margin.top + plotHeight} L ${x(0)},${margin.top + plotHeight} Z`;
    const area = createSvgElement('path', { class: 'chart-area', d: areaPath });
    const line = createSvgElement('path', { class: 'chart-line', d: linePath });
    const selectionLine = createSvgElement('line', {
        class: 'chart-selection-line',
        'data-selection-line': '',
        y1: margin.top,
        y2: margin.top + plotHeight
    });
    const selectionPoint = createSvgElement('circle', {
        class: 'chart-selection-point',
        'data-selection-point': '',
        r: '6'
    });

    chart.append(area, line, selectionLine, selectionPoint);
    return { x, y };
}

function updateChartSelection(chart, squareNumber, chartScale) {
    const { x, y } = chartScale;
    const index = squareNumber - 1;
    const selectedX = x(index);
    const selectedY = y(index);
    const selectionLine = chart.querySelector('[data-selection-line]');
    const selectionPoint = chart.querySelector('[data-selection-point]');

    selectionLine.setAttribute('x1', selectedX);
    selectionLine.setAttribute('x2', selectedX);
    selectionPoint.setAttribute('cx', selectedX);
    selectionPoint.setAttribute('cy', selectedY);
    selectionPoint.setAttribute('aria-label', `Casilla seleccionada: ${squareNumber}`);
}
