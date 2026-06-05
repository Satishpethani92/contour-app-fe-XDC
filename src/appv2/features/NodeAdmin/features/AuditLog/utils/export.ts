import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { exportAuditLog } from 'src/appv2/services/auditLog';
import { AuditLogRequest } from 'src/types';
import { fileDownload } from 'src/appv2/utils/file';

const downloadCsv = async (request?: AuditLogRequest) => {
  const res = await exportAuditLog(request);
  const blob = new Blob([res], { type: res.type });

  const fileName = `audit-log-${formatDateTime(
    new Date(),
    DateTimeFormat.ExportDateTime
  )}.csv`;

  fileDownload(blob, fileName);
};

export default downloadCsv;
