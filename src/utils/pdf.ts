import { Bill, Property, Tenant } from '../types';
import { formatCurrency, formatDate } from './formatters';

export const printBillPDF = (
  bill: Bill,
  property: Property,
  tenant: Tenant,
  landlordName: string = '张房东'
): void => {
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) {
    alert('请允许弹窗以生成账单');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <title>租房账单 - ${bill.month}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif; 
          background: #f1f5f9; 
          padding: 30px;
        }
        .bill-container {
          background: #fff;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        .bill-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 3px solid #0D9488;
          padding-bottom: 20px;
          margin-bottom: 24px;
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-logo {
          width: 48px; height: 48px;
          background: linear-gradient(135deg, #0D9488, #0891B2);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 24px; font-weight: bold;
        }
        .brand-title { font-size: 22px; font-weight: 700; color: #0f172a; }
        .brand-sub { font-size: 13px; color: #64748b; margin-top: 2px; }
        .bill-meta { text-align: right; }
        .bill-no { font-size: 13px; color: #64748b; }
        .bill-title { font-size: 28px; font-weight: 700; color: #0D9488; margin-top: 4px; }
        .info-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px 32px;
          background: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 24px;
        }
        .info-item { display: flex; font-size: 14px; }
        .info-label { color: #64748b; min-width: 80px; }
        .info-value { color: #0f172a; font-weight: 500; }
        .fee-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .fee-table th {
          background: #f1f5f9; color: #475569; padding: 12px 16px;
          text-align: left; font-weight: 600; font-size: 13px;
          border-bottom: 2px solid #e2e8f0;
        }
        .fee-table td {
          padding: 12px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #334155;
        }
        .fee-table .usage-col { color: #64748b; font-size: 12px; }
        .fee-table .subtotal-row td {
          background: #f8fafc; font-weight: 500; border-bottom: none;
        }
        .fee-table .total-row { background: linear-gradient(135deg, #0D9488, #0891B2); }
        .fee-table .total-row td { color: #fff; font-weight: 700; font-size: 16px; padding: 16px; border-bottom: none; }
        .fee-table .amount-col { text-align: right; font-variant-numeric: tabular-nums; }
        .fee-table .item-name { font-weight: 500; }
        .total-section {
          display: flex; justify-content: space-between; align-items: center;
          background: linear-gradient(135deg, #0f172a, #1e293b);
          padding: 20px 24px; border-radius: 12px; margin-bottom: 24px;
        }
        .total-label { color: #94a3b8; font-size: 13px; }
        .total-amount { color: #fff; font-size: 32px; font-weight: 700; font-variant-numeric: tabular-nums; }
        .payment-info {
          background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px;
          padding: 16px; margin-bottom: 24px;
        }
        .payment-title { color: #065f46; font-weight: 600; font-size: 14px; margin-bottom: 8px; }
        .payment-text { color: #047857; font-size: 13px; line-height: 1.8; }
        .sign-area {
          display: grid; grid-template-columns: 1fr 1fr; gap: 60px; padding-top: 40px;
        }
        .sign-box { border-top: 1px solid #cbd5e1; padding-top: 16px; }
        .sign-label { color: #64748b; font-size: 13px; margin-bottom: 40px; }
        .sign-placeholder { color: #475569; font-weight: 500; }
        .bill-footer { text-align: center; padding-top: 30px; margin-top: 20px; border-top: 1px dashed #e2e8f0; }
        .footer-text { color: #94a3b8; font-size: 12px; line-height: 1.8; }
        .paid-badge {
          display: inline-block; padding: 6px 16px; background: #10B981; color: #fff;
          border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 8px;
        }
        .overdue-badge {
          display: inline-block; padding: 6px 16px; background: #E11D48; color: #fff;
          border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 8px;
        }
      </style>
    </head>
    <body>
      <div class="bill-container">
        <div class="bill-header">
          <div class="brand">
            <div class="brand-logo">寓</div>
            <div>
              <div class="brand-title">寓管家账单</div>
              <div class="brand-sub">Rent & Utilities Management</div>
            </div>
          </div>
          <div class="bill-meta">
            <div class="bill-no">账单编号: ${bill.id.slice(-8).toUpperCase()}</div>
            <div class="bill-title">${bill.month.replace('-', '年')}月 账单</div>
            ${bill.status === 'paid' ? '<div class="paid-badge">✓ 已支付</div>' : ''}
            ${bill.status === 'overdue' ? '<div class="overdue-badge">⚠ 已逾期</div>' : ''}
          </div>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">房屋地址：</span>
            <span class="info-value">${property.address}</span>
          </div>
          <div class="info-item">
            <span class="info-label">租客姓名：</span>
            <span class="info-value">${tenant.name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">联系电话：</span>
            <span class="info-value">${tenant.phone}</span>
          </div>
          <div class="info-item">
            <span class="info-label">房东姓名：</span>
            <span class="info-value">${landlordName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">账期月份：</span>
            <span class="info-value">${bill.month.replace('-', '年')}月</span>
          </div>
          <div class="info-item">
            <span class="info-label">缴费截止：</span>
            <span class="info-value">${formatDate(bill.dueDate)}</span>
          </div>
        </div>

        <table class="fee-table">
          <thead>
            <tr>
              <th style="width: 25%;">费用项目</th>
              <th style="width: 25%;">用量/说明</th>
              <th style="width: 20%;">单价</th>
              <th class="amount-col" style="width: 30%;">金额（元）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="item-name">房屋租金</td>
              <td>-</td>
              <td>${formatCurrency(property.rentAmount)}/月</td>
              <td class="amount-col">${formatCurrency(bill.rentFee)}</td>
            </tr>
            <tr>
              <td class="item-name">水费</td>
              <td class="usage-col">使用 ${bill.waterUsage.toFixed(1)} 吨</td>
              <td>${formatCurrency(property.waterPrice)}/吨</td>
              <td class="amount-col">${formatCurrency(bill.waterFee)}</td>
            </tr>
            <tr>
              <td class="item-name">电费</td>
              <td class="usage-col">使用 ${bill.electricUsage.toFixed(1)} 度</td>
              <td>${formatCurrency(property.electricPrice)}/度</td>
              <td class="amount-col">${formatCurrency(bill.electricFee)}</td>
            </tr>
            <tr>
              <td class="item-name">燃气费</td>
              <td class="usage-col">使用 ${bill.gasUsage.toFixed(1)} m³</td>
              <td>${formatCurrency(property.gasPrice)}/m³</td>
              <td class="amount-col">${formatCurrency(bill.gasFee)}</td>
            </tr>
            <tr>
              <td class="item-name">物业管理费</td>
              <td class="usage-col">${property.area}㎡</td>
              <td>-</td>
              <td class="amount-col">${formatCurrency(bill.propertyFee)}</td>
            </tr>
            ${bill.otherFee ? `
            <tr>
              <td class="item-name">${bill.otherFeeName || '其他费用'}</td>
              <td class="usage-col">-</td>
              <td>-</td>
              <td class="amount-col">${formatCurrency(bill.otherFee)}</td>
            </tr>
            ` : ''}
            <tr class="total-row">
              <td colspan="3">账单合计金额</td>
              <td class="amount-col">${formatCurrency(bill.totalAmount)}</td>
            </tr>
          </tbody>
        </table>

        <div class="payment-info">
          <div class="payment-title">💡 温馨提示</div>
          <div class="payment-text">
            请在 ${formatDate(bill.dueDate)} 前完成缴费，逾期将产生滞纳金。<br>
            如对本账单有疑问，请及时与房东联系沟通。
          </div>
        </div>

        <div class="sign-area">
          <div class="sign-box">
            <div class="sign-label">房东签字确认</div>
            <div class="sign-placeholder">${landlordName}</div>
          </div>
          <div class="sign-box">
            <div class="sign-label">租客签字确认</div>
            <div class="sign-placeholder">${bill.paidDate ? `${tenant.name}（已确认）` : ''}</div>
          </div>
        </div>

        <div class="bill-footer">
          <div class="footer-text">
            本账单由「寓管家」系统自动生成，具有同等法律效力<br>
            如有疑问请致电客服热线：400-888-8888 | 生成时间：${formatDate(bill.createdAt)}
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
};

export const downloadBillPDF = (
  bill: Bill,
  property: Property,
  tenant: Tenant,
  landlordName: string = '张房东'
): void => {
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <title>账单_${bill.month}_${property.address.slice(-6)}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif; 
          background: #f1f5f9; 
          padding: 30px;
        }
        .bill-container {
          background: #fff;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        .bill-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 3px solid #0D9488;
          padding-bottom: 20px;
          margin-bottom: 24px;
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-logo {
          width: 48px; height: 48px;
          background: linear-gradient(135deg, #0D9488, #0891B2);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 24px; font-weight: bold;
        }
        .brand-title { font-size: 22px; font-weight: 700; color: #0f172a; }
        .brand-sub { font-size: 13px; color: #64748b; margin-top: 2px; }
        .bill-meta { text-align: right; }
        .bill-no { font-size: 13px; color: #64748b; }
        .bill-title { font-size: 28px; font-weight: 700; color: #0D9488; margin-top: 4px; }
        .info-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px 32px;
          background: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 24px;
        }
        .info-item { display: flex; font-size: 14px; }
        .info-label { color: #64748b; min-width: 80px; }
        .info-value { color: #0f172a; font-weight: 500; }
        .fee-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .fee-table th {
          background: #f1f5f9; color: #475569; padding: 12px 16px;
          text-align: left; font-weight: 600; font-size: 13px;
          border-bottom: 2px solid #e2e8f0;
        }
        .fee-table td {
          padding: 12px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #334155;
        }
        .fee-table .usage-col { color: #64748b; font-size: 12px; }
        .fee-table .subtotal-row td {
          background: #f8fafc; font-weight: 500; border-bottom: none;
        }
        .fee-table .total-row { background: linear-gradient(135deg, #0D9488, #0891B2); }
        .fee-table .total-row td { color: #fff; font-weight: 700; font-size: 16px; padding: 16px; border-bottom: none; }
        .fee-table .amount-col { text-align: right; font-variant-numeric: tabular-nums; }
        .fee-table .item-name { font-weight: 500; }
        .total-section {
          display: flex; justify-content: space-between; align-items: center;
          background: linear-gradient(135deg, #0f172a, #1e293b);
          padding: 20px 24px; border-radius: 12px; margin-bottom: 24px;
        }
        .total-label { color: #94a3b8; font-size: 13px; }
        .total-amount { color: #fff; font-size: 32px; font-weight: 700; font-variant-numeric: tabular-nums; }
        .payment-info {
          background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px;
          padding: 16px; margin-bottom: 24px;
        }
        .payment-title { color: #065f46; font-weight: 600; font-size: 14px; margin-bottom: 8px; }
        .payment-text { color: #047857; font-size: 13px; line-height: 1.8; }
        .sign-area {
          display: grid; grid-template-columns: 1fr 1fr; gap: 60px; padding-top: 40px;
        }
        .sign-box { border-top: 1px solid #cbd5e1; padding-top: 16px; }
        .sign-label { color: #64748b; font-size: 13px; margin-bottom: 40px; }
        .sign-placeholder { color: #475569; font-weight: 500; }
        .bill-footer { text-align: center; padding-top: 30px; margin-top: 20px; border-top: 1px dashed #e2e8f0; }
        .footer-text { color: #94a3b8; font-size: 12px; line-height: 1.8; }
        .paid-badge {
          display: inline-block; padding: 6px 16px; background: #10B981; color: #fff;
          border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 8px;
        }
        .overdue-badge {
          display: inline-block; padding: 6px 16px; background: #E11D48; color: #fff;
          border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 8px;
        }
        @media print {
          body { background: #fff; padding: 0; }
          .bill-container { box-shadow: none; padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="bill-container">
        <div class="bill-header">
          <div class="brand">
            <div class="brand-logo">寓</div>
            <div>
              <div class="brand-title">寓管家账单</div>
              <div class="brand-sub">Rent & Utilities Management</div>
            </div>
          </div>
          <div class="bill-meta">
            <div class="bill-no">账单编号: ${bill.id.slice(-8).toUpperCase()}</div>
            <div class="bill-title">${bill.month.replace('-', '年')}月 账单</div>
            ${bill.status === 'paid' ? '<div class="paid-badge">✓ 已支付</div>' : ''}
            ${bill.status === 'overdue' ? '<div class="overdue-badge">⚠ 已逾期</div>' : ''}
          </div>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">房屋地址：</span>
            <span class="info-value">${property.address}</span>
          </div>
          <div class="info-item">
            <span class="info-label">租客姓名：</span>
            <span class="info-value">${tenant.name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">联系电话：</span>
            <span class="info-value">${tenant.phone}</span>
          </div>
          <div class="info-item">
            <span class="info-label">房东姓名：</span>
            <span class="info-value">${landlordName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">账期月份：</span>
            <span class="info-value">${bill.month.replace('-', '年')}月</span>
          </div>
          <div class="info-item">
            <span class="info-label">缴费截止：</span>
            <span class="info-value">${formatDate(bill.dueDate)}</span>
          </div>
        </div>

        <table class="fee-table">
          <thead>
            <tr>
              <th style="width: 25%;">费用项目</th>
              <th style="width: 25%;">用量/说明</th>
              <th style="width: 20%;">单价</th>
              <th class="amount-col" style="width: 30%;">金额（元）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="item-name">房屋租金</td>
              <td>-</td>
              <td>${formatCurrency(property.rentAmount)}/月</td>
              <td class="amount-col">${formatCurrency(bill.rentFee)}</td>
            </tr>
            <tr>
              <td class="item-name">水费</td>
              <td class="usage-col">使用 ${bill.waterUsage.toFixed(1)} 吨</td>
              <td>${formatCurrency(property.waterPrice)}/吨</td>
              <td class="amount-col">${formatCurrency(bill.waterFee)}</td>
            </tr>
            <tr>
              <td class="item-name">电费</td>
              <td class="usage-col">使用 ${bill.electricUsage.toFixed(1)} 度</td>
              <td>${formatCurrency(property.electricPrice)}/度</td>
              <td class="amount-col">${formatCurrency(bill.electricFee)}</td>
            </tr>
            <tr>
              <td class="item-name">燃气费</td>
              <td class="usage-col">使用 ${bill.gasUsage.toFixed(1)} m³</td>
              <td>${formatCurrency(property.gasPrice)}/m³</td>
              <td class="amount-col">${formatCurrency(bill.gasFee)}</td>
            </tr>
            <tr>
              <td class="item-name">物业管理费</td>
              <td class="usage-col">${property.area}㎡</td>
              <td>-</td>
              <td class="amount-col">${formatCurrency(bill.propertyFee)}</td>
            </tr>
            ${bill.otherFee ? `
            <tr>
              <td class="item-name">${bill.otherFeeName || '其他费用'}</td>
              <td class="usage-col">-</td>
              <td>-</td>
              <td class="amount-col">${formatCurrency(bill.otherFee)}</td>
            </tr>
            ` : ''}
            <tr class="total-row">
              <td colspan="3">账单合计金额</td>
              <td class="amount-col">${formatCurrency(bill.totalAmount)}</td>
            </tr>
          </tbody>
        </table>

        <div class="payment-info">
          <div class="payment-title">💡 温馨提示</div>
          <div class="payment-text">
            请在 ${formatDate(bill.dueDate)} 前完成缴费，逾期将产生滞纳金。<br>
            如对本账单有疑问，请及时与房东联系沟通。
          </div>
        </div>

        <div class="sign-area">
          <div class="sign-box">
            <div class="sign-label">房东签字确认</div>
            <div class="sign-placeholder">${landlordName}</div>
          </div>
          <div class="sign-box">
            <div class="sign-label">租客签字确认</div>
            <div class="sign-placeholder">${bill.paidDate ? `${tenant.name}（已确认）` : ''}</div>
          </div>
        </div>

        <div class="bill-footer">
          <div class="footer-text">
            本账单由「寓管家」系统自动生成，具有同等法律效力<br>
            如有疑问请致电客服热线：400-888-8888 | 生成时间：${formatDate(bill.createdAt)}
          </div>
        </div>
      </div>
      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `账单_${bill.month}_${property.address.slice(-6)}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
