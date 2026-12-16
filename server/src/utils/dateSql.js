/**
 * Shared helpers for determining the true field collection timestamp of a record.
 *
 * Historically, imported billing drafts received `capture_time DEFAULT now()` at import
 * time (Nov 11/12), and subsequent field edits (`PUT /api/records/:id`) updated
 * `updated_at` without updating `capture_time`. When a record has `bill_number` and
 * `capture_time = created_at` while `updated_at != created_at`, the earliest uploaded
 * photo timestamp (or `updated_at`) reflects the true field collection date.
 */

export function effectiveCaptureTsSql(alias = 'r') {
  const p = alias ? `${alias}.` : '';
  return `(CASE
    WHEN ${p}attributes->>'bill_number' IS NOT NULL
     AND ${p}attributes->>'bill_number' != ''
     AND ${p}capture_time = ${p}created_at
     AND ${p}updated_at IS NOT NULL
     AND ${p}updated_at != ${p}created_at
    THEN COALESCE((SELECT MIN(ph.uploaded_at) FROM photos ph WHERE ph.record_id = ${p}id), ${p}updated_at)
    ELSE COALESCE(${p}capture_time, ${p}updated_at, ${p}created_at)
  END)`;
}

export function getEffectiveCaptureTimestamp(record, earliestPhotoDateByRecordId = null) {
  if (!record) return null;
  const hasBill = !!(record.attributes?.bill_number);
  if (
    hasBill &&
    record.capture_time &&
    record.created_at &&
    record.capture_time === record.created_at &&
    record.updated_at &&
    record.updated_at !== record.created_at
  ) {
    const photoTs = earliestPhotoDateByRecordId ? earliestPhotoDateByRecordId[record.id] : null;
    return photoTs || record.updated_at;
  }
  return record.capture_time || record.updated_at || record.created_at || null;
}
