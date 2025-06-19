import * as Print from 'expo-print';

export const handlePrint = async (data, additionalInput,listName) => {
  const htmlContent = `
  <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
        }
        table {
          width: 40%;
          border-collapse: none;
        }
        th, td {
          border: none;
          padding: 5px;
          text-align: left;
        }
      </style>
    </head>
    <body>
      <h1>Lista da ${listName}</h1>
      <table>
        <thead>
          <tr>
            <th>Produto</th>
            <th>Quantidade</th>
          </tr>
        </thead>
        <tbody>
          ${data.map((item, index) => `
            <tr>
              <td>${item.name || 'N/A'}</td>
              <td>${additionalInput[index] || 'N/A'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
  </html>
  `;


  try {
    await Print.printAsync({ html: htmlContent });
  } catch (error) {
    console.error("Erro ao imprimir:", error);
  }
};
