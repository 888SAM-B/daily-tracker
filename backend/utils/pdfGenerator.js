const puppeteer = require('puppeteer');

const generatePDF = async (data) => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    // Create HTML template for the report
    const htmlContent = `
        <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; color: #1A3263; background: #E8E2DB; }
                    .header { text-align: center; border-bottom: 2px solid #FAB95B; padding-bottom: 20px; }
                    .stats { margin-top: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                    .card { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                    .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    .table th, .table td { border: 1px solid #547792; padding: 10px; text-align: left; }
                    .table th { background: #547792; color: white; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>28 Days Challenge Report</h1>
                    <p>User: ${data.userName}</p>
                    <p>Week: ${data.week}</p>
                </div>
                <div class="stats">
                    <div class="card">
                        <h3>Total Score</h3>
                        <p style="font-size: 24px; color: #FAB95B;">${data.totalScore} / 700</p>
                    </div>
                </div>
                <table class="table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Routine</th>
                            <th>Health</th>
                            <th>Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.entries.map(entry => `
                            <tr>
                                <td>${entry.date}</td>
                                <td>${Object.keys(entry.routine).length} tasks</td>
                                <td>${Object.keys(entry.health).length} tasks</td>
                                <td>${entry.score.total}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </body>
        </html>
    `;

    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4' });

    await browser.close();
    return pdfBuffer;
};

module.exports = { generatePDF };
