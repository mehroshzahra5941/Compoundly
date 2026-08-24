/* =====================================================
   COMPOUNDLY CALCULATOR
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ================= ELEMENTS ================= */

    const loader =
        document.getElementById("calcLoader");

    const page =
        document.getElementById("calculatorPage");

    const initialInvestment =
        document.getElementById("initialInvestment");

    const monthlyContribution =
        document.getElementById("monthlyContribution");

    const interestRate =
        document.getElementById("interestRate");

    const years =
        document.getElementById("years");

    const compoundFrequency =
        document.getElementById("compoundFrequency");

    const rateDisplay =
        document.getElementById("rateDisplay");

    const yearsDisplay =
        document.getElementById("yearsDisplay");

    const futureValue =
        document.getElementById("futureValue");

    const resultYears =
        document.getElementById("resultYears");

    const totalInvested =
        document.getElementById("totalInvested");

    const interestEarned =
        document.getElementById("interestEarned");

    const interestPercent =
        document.getElementById("interestPercent");

    const progressFill =
        document.getElementById("progressFill");

    const resultMessage =
        document.getElementById("resultMessage");

    const yearTable =
        document.getElementById("yearTable");

    const chartStarting =
        document.getElementById("chartStarting");

    const chartFinal =
        document.getElementById("chartFinal");

    const chartGrowth =
        document.getElementById("chartGrowth");

    const resetButton =
        document.getElementById("resetButton");

    const canvas =
        document.getElementById("growthChart");

    const ctx =
        canvas.getContext("2d");


    /* ================= LOADER ================= */

    setTimeout(() => {

        loader.classList.add("hide");
        page.classList.add("show");

    }, 1500);


    /* ================= FORMAT MONEY ================= */

    function formatMoney(value) {

        return new Intl.NumberFormat("en-US", {

            style: "currency",
            currency: "USD",

            maximumFractionDigits: 0

        }).format(value);

    }


    /* ================= FORMAT COMPACT ================= */

    function formatCompact(value) {

        if (value >= 1000000000) {

            return "$" +
                (value / 1000000000).toFixed(1) +
                "B";

        }

        if (value >= 1000000) {

            return "$" +
                (value / 1000000).toFixed(1) +
                "M";

        }

        if (value >= 1000) {

            return "$" +
                (value / 1000).toFixed(1) +
                "K";

        }

        return "$" +
            Math.round(value);

    }


    /* ================= CALCULATE YEAR ================= */

    function calculateYearlyData() {

        const starting =
            Math.max(
                0,
                Number(initialInvestment.value) || 0
            );

        const monthly =
            Math.max(
                0,
                Number(monthlyContribution.value) || 0
            );

        const annualRate =
            Math.max(
                0,
                Number(interestRate.value) || 0
            ) / 100;

        const totalYears =
            Math.max(
                1,
                Number(years.value) || 1
            );

        const frequency =
            Number(compoundFrequency.value);


        /*
            We calculate month by month.

            This makes the monthly contribution behave
            naturally even when the selected compounding
            frequency changes.
        */

        const monthlyRate =
            Math.pow(
                1 + annualRate / frequency,
                frequency / 12
            ) - 1;


        let balance = starting;

        const data = [];

        for (
            let year = 1;
            year <= totalYears;
            year++
        ) {

            const months =
                year * 12;

            for (
                let month = (year - 1) * 12 + 1;
                month <= months;
                month++
            ) {

                balance =
                    balance * (1 + monthlyRate);

                balance += monthly;

            }


            const invested =
                starting +
                monthly * year * 12;

            const interest =
                Math.max(
                    0,
                    balance - invested
                );

            data.push({

                year: year,

                invested: invested,

                interest: interest,

                value: balance

            });

        }

        return data;

    }


    /* ================= MAIN UPDATE ================= */

    function updateCalculator() {

        const data =
            calculateYearlyData();

        if (!data.length) return;


        const final =
            data[data.length - 1];

        const starting =
            Math.max(
                0,
                Number(initialInvestment.value) || 0
            );

        const monthly =
            Math.max(
                0,
                Number(monthlyContribution.value) || 0
            );

        const totalInvestedAmount =
            final.invested;

        const interest =
            final.interest;

        const totalGrowthPercent =
            totalInvestedAmount > 0
                ? (
                    interest /
                    totalInvestedAmount
                ) * 100
                : 0;


        /* ===== DISPLAY VALUES ===== */

        rateDisplay.textContent =
            `${Number(interestRate.value).toFixed(
                interestRate.value % 1 === 0 ? 0 : 1
            )}%`;

        yearsDisplay.textContent =
            `${years.value} ${
                Number(years.value) === 1
                    ? "year"
                    : "years"
            }`;

        futureValue.textContent =
            formatMoney(final.value);

        resultYears.textContent =
            years.value;

        totalInvested.textContent =
            formatMoney(totalInvestedAmount);

        interestEarned.textContent =
            formatMoney(interest);

        interestPercent.textContent =
            `${totalGrowthPercent.toFixed(1)}% growth`;


        /* ===== PROGRESS BAR ===== */

        /*
            This is deliberately capped at 100%.
            It represents the proportion of the
            final value that came from growth.
        */

        const growthRatio =
            final.value > 0
                ? (interest / final.value) * 100
                : 0;

        progressFill.style.width =
            `${Math.min(
                100,
                Math.max(0, growthRatio)
            )}%`;


        /* ===== MESSAGE ===== */

        if (interest <= 0) {

            resultMessage.textContent =
                "With no interest, your final value comes entirely from the money you contribute.";

        } else if (interest < totalInvestedAmount) {

            resultMessage.textContent =
                "Your contributions are still doing most of the work, but compound growth is beginning to add a meaningful boost.";

        } else {

            resultMessage.textContent =
                "Your projected interest has grown beyond your total contributions — this is the power of compounding over time.";

        }


        /* ===== CHART SUMMARY ===== */

        chartStarting.textContent =
            formatMoney(starting);

        chartFinal.textContent =
            formatMoney(final.value);

        chartGrowth.textContent =
            `${totalGrowthPercent.toFixed(1)}%`;


        /* ===== TABLE ===== */

        generateTable(data);


        /* ===== CHART ===== */

        drawChart(data);

    }


    /* ================= TABLE ================= */

    function generateTable(data) {

        yearTable.innerHTML = "";

        data.forEach(item => {

            const row =
                document.createElement("tr");

            row.innerHTML = `

                <td>
                    <strong>
                        Year ${item.year}
                    </strong>
                </td>

                <td>
                    ${formatMoney(item.invested)}
                </td>

                <td>
                    ${formatMoney(item.interest)}
                </td>

                <td>
                    ${formatMoney(item.value)}
                </td>

            `;

            yearTable.appendChild(row);

        });

    }


    /* ================= CANVAS RESIZE ================= */

    function resizeCanvas() {

        const rect =
            canvas.getBoundingClientRect();

        const dpr =
            window.devicePixelRatio || 1;

        canvas.width =
            rect.width * dpr;

        canvas.height =
            rect.height * dpr;

        ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );

        return {

            width: rect.width,
            height: rect.height

        };

    }


    /* ================= CHART ================= */

    function drawChart(data) {

        const dimensions =
            resizeCanvas();

        const width =
            dimensions.width;

        const height =
            dimensions.height;


        ctx.clearRect(
            0,
            0,
            width,
            height
        );


        if (!data.length) return;


        /* ===== CHART PADDING ===== */

        const padding = {

            top: 20,
            right: 20,
            bottom: 38,
            left: 62

        };


        const chartWidth =
            width -
            padding.left -
            padding.right;

        const chartHeight =
            height -
            padding.top -
            padding.bottom;


        /* ===== MAXIMUM ===== */

        const maxValue =
            Math.max(
                ...data.map(item => item.value),
                1
            );


        /*
            Add some breathing room above
            the highest point.
        */

        const chartMax =
            maxValue * 1.10;


        /* ================= GRID ================= */

        ctx.font =
            "10px Inter, sans-serif";

        ctx.lineWidth = 1;


        const gridLines = 5;

        for (
            let i = 0;
            i <= gridLines;
            i++
        ) {

            const y =
                padding.top +
                chartHeight -
                (chartHeight * i / gridLines);

            ctx.strokeStyle =
                "#eeeaf4";

            ctx.beginPath();

            ctx.moveTo(
                padding.left,
                y
            );

            ctx.lineTo(
                width - padding.right,
                y
            );

            ctx.stroke();


            const value =
                chartMax *
                (i / gridLines);

            ctx.fillStyle =
                "#aaa6b3";

            ctx.textAlign =
                "right";

            ctx.textBaseline =
                "middle";

            ctx.fillText(
                formatCompact(value),
                padding.left - 10,
                y
            );

        }


        /* ================= POINT POSITION ================= */

        function getX(index) {

            if (data.length === 1) {

                return padding.left +
                    chartWidth / 2;

            }

            return (
                padding.left +
                (index /
                    (data.length - 1)
                ) *
                chartWidth
            );

        }


        function getY(value) {

            return (
                padding.top +
                chartHeight -
                (value / chartMax) *
                chartHeight
            );

        }


        /* ================= X LABELS ================= */

        ctx.fillStyle =
            "#aaa6b3";

        ctx.font =
            "10px Inter, sans-serif";

        ctx.textAlign =
            "center";

        ctx.textBaseline =
            "top";


        /*
            Don't overcrowd mobile charts.

            Maximum number of visible labels:
            around 8.
        */

        const maxLabels =
            width < 500 ? 6 : 10;

        const labelStep =
            Math.max(
                1,
                Math.ceil(
                    data.length / maxLabels
                )
            );


        data.forEach((item, index) => {

            if (
                index % labelStep !== 0 &&
                index !== data.length - 1
            ) {
                return;
            }

            ctx.fillText(
                `Year ${item.year}`,
                getX(index),
                height - padding.bottom + 13
            );

        });


        /* ================= INVESTED LINE ================= */

        ctx.beginPath();

        data.forEach((item, index) => {

            const x =
                getX(index);

            const y =
                getY(item.invested);

            if (index === 0) {

                ctx.moveTo(x, y);

            } else {

                ctx.lineTo(x, y);

            }

        });

        ctx.strokeStyle =
            "#b9b4c3";

        ctx.lineWidth = 2;

        ctx.setLineDash([5, 5]);

        ctx.stroke();

        ctx.setLineDash([]);


        /* ================= GROWTH AREA ================= */

        const gradient =
            ctx.createLinearGradient(
                0,
                padding.top,
                0,
                height
            );

        gradient.addColorStop(
            0,
            "rgba(124, 77, 255, 0.18)"
        );

        gradient.addColorStop(
            1,
            "rgba(124, 77, 255, 0)"
        );


        ctx.beginPath();

        data.forEach((item, index) => {

            const x =
                getX(index);

            const y =
                getY(item.value);

            if (index === 0) {

                ctx.moveTo(x, y);

            } else {

                /*
                    Smooth-ish curve using
                    quadratic control points.
                */

                const previousX =
                    getX(index - 1);

                const previousY =
                    getY(
                        data[index - 1].value
                    );

                const controlX =
                    (previousX + x) / 2;

                ctx.quadraticCurveTo(
                    controlX,
                    previousY,
                    x,
                    y
                );

            }

        });


        const lastX =
            getX(data.length - 1);

        const firstX =
            getX(0);

        ctx.lineTo(
            lastX,
            padding.top + chartHeight
        );

        ctx.lineTo(
            firstX,
            padding.top + chartHeight
        );

        ctx.closePath();

        ctx.fillStyle =
            gradient;

        ctx.fill();


        /* ================= TOTAL VALUE LINE ================= */

        ctx.beginPath();

        data.forEach((item, index) => {

            const x =
                getX(index);

            const y =
                getY(item.value);

            if (index === 0) {

                ctx.moveTo(x, y);

            } else {

                const previousX =
                    getX(index - 1);

                const previousY =
                    getY(
                        data[index - 1].value
                    );

                const controlX =
                    (previousX + x) / 2;

                ctx.quadraticCurveTo(
                    controlX,
                    previousY,
                    x,
                    y
                );

            }

        });

        ctx.strokeStyle =
            "#7c4dff";

        ctx.lineWidth = 3;

        ctx.lineCap =
            "round";

        ctx.lineJoin =
            "round";

        ctx.stroke();


        /* ================= FINAL POINT ================= */

        const finalIndex =
            data.length - 1;

        const finalX =
            getX(finalIndex);

        const finalY =
            getY(
                data[finalIndex].value
            );


        ctx.beginPath();

        ctx.arc(
            finalX,
            finalY,
            5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            "#ffffff";

        ctx.fill();

        ctx.strokeStyle =
            "#7c4dff";

        ctx.lineWidth = 3;

        ctx.stroke();


        /* ================= START POINT ================= */

        const startX =
            getX(0);

        const startY =
            getY(data[0].value);


        ctx.beginPath();

        ctx.arc(
            startX,
            startY,
            4,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            "#ffffff";

        ctx.fill();

        ctx.strokeStyle =
            "#7c4dff";

        ctx.lineWidth = 2;

        ctx.stroke();

    }


    /* ================= EVENTS ================= */

    [
        initialInvestment,
        monthlyContribution,
        interestRate,
        years,
        compoundFrequency
    ].forEach(element => {

        element.addEventListener(
            "input",
            updateCalculator
        );

        element.addEventListener(
            "change",
            updateCalculator
        );

    });


    /* ================= RESET ================= */

    resetButton.addEventListener(
        "click",
        () => {

            initialInvestment.value =
                10000;

            monthlyContribution.value =
                300;

            interestRate.value =
                8;

            years.value =
                10;

            compoundFrequency.value =
                12;

            updateCalculator();

        }
    );


    /* ================= RESIZE ================= */

    let resizeTimeout;

    window.addEventListener(
        "resize",
        () => {

            clearTimeout(resizeTimeout);

            resizeTimeout =
                setTimeout(() => {

                    const data =
                        calculateYearlyData();

                    drawChart(data);

                }, 100);

        }
    );


    /* ================= INITIAL CALCULATION ================= */

    updateCalculator();

});

/* =====================================================
   CURRENCY CONVERTER
===================================================== */

const usdAmount =
    document.getElementById("usdAmount");

const targetCurrency =
    document.getElementById("targetCurrency");

const convertedAmount =
    document.getElementById("convertedAmount");

const targetSymbol =
    document.getElementById("targetSymbol");

const targetCurrencyName =
    document.getElementById("targetCurrencyName");

const exchangeRateText =
    document.getElementById("exchangeRateText");

const rateUpdated =
    document.getElementById("rateUpdated");


/* ================= CURRENCY INFORMATION ================= */

const currencyInfo = {

    PKR: {
        symbol: "₨",
        name: "Pakistani Rupee",
        flag: "🇵🇰"
    },

    EUR: {
        symbol: "€",
        name: "Euro",
        flag: "🇪🇺"
    },

    GBP: {
        symbol: "£",
        name: "British Pound",
        flag: "🇬🇧"
    },

    CAD: {
        symbol: "C$",
        name: "Canadian Dollar",
        flag: "🇨🇦"
    },

    AUD: {
        symbol: "A$",
        name: "Australian Dollar",
        flag: "🇦🇺"
    },

    CHF: {
        symbol: "CHF",
        name: "Swiss Franc",
        flag: "🇨🇭"
    },

    JPY: {
        symbol: "¥",
        name: "Japanese Yen",
        flag: "🇯🇵"
    },

    CNY: {
        symbol: "¥",
        name: "Chinese Yuan",
        flag: "🇨🇳"
    },

    KRW: {
        symbol: "₩",
        name: "South Korean Won",
        flag: "🇰🇷"
    },

    AED: {
        symbol: "د.إ",
        name: "UAE Dirham",
        flag: "🇦🇪"
    },

    SAR: {
        symbol: "﷼",
        name: "Saudi Riyal",
        flag: "🇸🇦"
    }

};


/* ================= STORE RATES ================= */

let exchangeRates = {};


/* ================= FETCH RATES ================= */

async function loadExchangeRates() {

    exchangeRateText.textContent =
        "Loading current exchange rate...";

    rateUpdated.textContent =
        "Updating";


    try {

        const response =
            await fetch(
                "https://open.er-api.com/v6/latest/USD"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to fetch exchange rates."
            );

        }


        const data =
            await response.json();


        if (
            data.result !== "success" ||
            !data.rates
        ) {

            throw new Error(
                "Invalid exchange-rate response."
            );

        }


        exchangeRates =
            data.rates;


        convertCurrency();


        rateUpdated.textContent =
            "Live rate";


    } catch (error) {

        console.error(
            "Currency API error:",
            error
        );


        exchangeRateText.textContent =
            "Exchange rate unavailable";

        rateUpdated.textContent =
            "Try again later";

    }

}


/* ================= CONVERT ================= */

function convertCurrency() {

    const amount =
        Math.max(
            0,
            Number(usdAmount.value) || 0
        );


    const currency =
        targetCurrency.value;


    const rate =
        exchangeRates[currency];


    const info =
        currencyInfo[currency];


    if (!rate || !info) {

        convertedAmount.value =
            "Unavailable";

        return;

    }


    const converted =
        amount * rate;


    /* ===== RESULT ===== */

    convertedAmount.value =
        converted.toLocaleString(
            "en-US",
            {
                maximumFractionDigits: 2
            }
        );


    /* ===== SYMBOL ===== */

    targetSymbol.textContent =
        info.symbol;


    /* ===== NAME ===== */

    targetCurrencyName.textContent =
        `${info.flag} ${info.name}`;


    /* ===== RATE ===== */

    exchangeRateText.textContent =
        `1 USD = ${rate.toLocaleString(
            "en-US",
            {
                maximumFractionDigits: 4
            }
        )} ${currency}`;


    rateUpdated.textContent =
        "Updated just now";

}


/* ================= EVENTS ================= */

usdAmount.addEventListener(
    "input",
    convertCurrency
);


targetCurrency.addEventListener(
    "change",
    convertCurrency
);


/* ================= LOAD ================= */

loadExchangeRates();