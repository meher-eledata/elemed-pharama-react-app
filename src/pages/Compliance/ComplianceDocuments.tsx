import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Collapse,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { StandardButton } from '../../components/Common';
import {
  COMPLIANCE_CARD_SX,
  COMPLIANCE_CHIP_BASE_SX,
  COMPLIANCE_CONSTANTS,
  COMPLIANCE_FIELD_SX,
  COMPLIANCE_STATE_CHIP,
  complianceBasePath,
} from '../../config/constants/Compliance.constants';
import { COMPLIANCE_LABELS } from '../../config/label/Compliance.labels';
import {
  COMPLIANCE_PAGE_SIZE,
  COMPLIANCE_PAGE_SIZE_MAX,
  useGetComplianceDocumentTypesQuery,
  useGetComplianceDocumentsQuery,
  useGetComplianceNotificationSettingsQuery,
  useLazyGetComplianceVersionBlobQuery,
  useLazyGetComplianceVersionDownloadLinkQuery,
  type ComplianceDocument,
  type ComplianceDocumentType,
  type ComplianceDocumentTypeRef,
  type ComplianceStatusFilter,
  type ComplianceVersion,
} from '../../redux/slices/complianceApi';
import { extractErrorMessage, logError } from '../../utils/errorUtils';
import ComplianceNav from './components/ComplianceNav';
import CreateDocumentModal from './components/CreateDocumentModal';
import DocumentRowMenu from './components/DocumentRowMenu';
import EditDocumentModal from './components/EditDocumentModal';
import UploadVersionModal from './components/UploadVersionModal';
import VersionHistory from './components/VersionHistory';
import { deriveComplianceState, formatApiDate, triggerBlobDownload } from './compliance.utils';

const L = COMPLIANCE_LABELS;
const C = COMPLIANCE_CONSTANTS;

interface TypeGroup {
  type: ComplianceDocumentType | ComplianceDocumentTypeRef;
  documents: ComplianceDocument[];
}

interface ToastState {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
}

const ComplianceDocuments: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Document types are set up on the Settings tab, which only the admin portal
  // mounts (RoleGuard already keeps staff out of it), so the empty-catalogue
  // shortcut is offered only where it can actually be followed.
  const settingsPath =
    complianceBasePath(location.pathname) === C.ADMIN_ROUTE_BASE
      ? `${C.ADMIN_ROUTE_BASE}/${C.SETTINGS_PATH}`
      : null;
  const [statusFilter, setStatusFilter] = useState<ComplianceStatusFilter>('ACTIVE');
  const [typeFilter, setTypeFilter] = useState<number | ''>('');
  // The list is PAGED server-side (default 50, hard cap 200). "Load more" grows the
  // page exactly like the notification panel; a compliance list is never allowed to
  // look complete when it is truncated.
  const [limit, setLimit] = useState(COMPLIANCE_PAGE_SIZE);
  const [expandedDocumentId, setExpandedDocumentId] = useState<number | null>(null);
  const [editingVersionId, setEditingVersionId] = useState<number | null>(null);
  const [createTypeId, setCreateTypeId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  // A deep link to an existing document's upload step waits here until the list
  // resolves (the modal needs the document's title).
  const [pendingUploadId, setPendingUploadId] = useState<number | null>(null);
  const [uploadTarget, setUploadTarget] = useState<{ id: number; title: string } | null>(null);
  const [editTarget, setEditTarget] = useState<ComplianceDocument | null>(null);
  const [downloadingVersionId, setDownloadingVersionId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState>({ open: false, message: '', severity: 'success' });

  // The whole catalogue (archived included) in one cached query — the same one
  // Settings and the calendar read. "Active only" narrows it here, so the cards,
  // the type filter and the create flow all agree on which types are live.
  const {
    data: allTypes,
    isLoading: typesLoading,
    isError: typesError,
  } = useGetComplianceDocumentTypesQuery({ status: 'all' });
  const activeTypes = useMemo(
    () => (allTypes ?? []).filter((type) => type.status === 'ACTIVE'),
    [allTypes],
  );
  const types = statusFilter === 'ACTIVE' ? activeTypes : (allTypes ?? []);
  const {
    currentData: currentDocumentsPage,
    data: lastDocumentsPage,
    isFetching: documentsFetching,
    isError: documentsError,
  } = useGetComplianceDocumentsQuery({
    status: statusFilter,
    type_id: typeFilter || undefined,
    // "Active only" means active TYPES too, filtered server-side so the counts hold.
    type_status: statusFilter === 'ACTIVE' ? 'ACTIVE' : undefined,
    limit,
  });
  // `data` keeps the PREVIOUS filters' rows while new ones load, which would paint
  // e.g. every non-matching type as "nothing filed" — so the page renders from
  // `currentData`. The one exception is "Load more": every filter change goes
  // through applyFilters, which resets the limit, so a grown limit means the
  // previous page has the same filters and can stay on screen.
  const documentsPage =
    currentDocumentsPage ?? (limit > COMPLIANCE_PAGE_SIZE ? lastDocumentsPage : undefined);
  // The response is an ENVELOPE: rows plus the unpaged `total` for these filters
  // and a server-derived `has_more`.
  const pageDocuments = useMemo(() => documentsPage?.documents ?? [], [documentsPage]);
  // Guard for a backend that predates `type_status` and ignores it: archived-type
  // rows still arrive under "Active only". They stay hidden, and the server's
  // `total` (which counted them) is not claimed.
  const documents = useMemo(
    () =>
      statusFilter === 'ACTIVE'
        ? pageDocuments.filter((document) => document.document_type.status === 'ACTIVE')
        : pageDocuments,
    [pageDocuments, statusFilter],
  );
  const totalDocuments =
    documents.length === pageDocuments.length ? (documentsPage?.total ?? documents.length) : null;
  // Read-only for every member; used only to colour the "expiring" window the same
  // way the reminders do.
  const { data: settings } = useGetComplianceNotificationSettingsQuery();

  const [triggerDownloadLink] = useLazyGetComplianceVersionDownloadLinkQuery();
  const [triggerVersionBlob] = useLazyGetComplianceVersionBlobQuery();

  const showToast = useCallback((message: string, severity: 'success' | 'error') => {
    setToast({ open: true, message, severity });
  }, []);

  const leadDaysForType = useCallback(
    (typeId: number): number[] => {
      const override = settings?.overrides.find((o) => o.document_type_id === typeId);
      return override?.lead_days ?? settings?.lead_days ?? [...C.DEFAULT_LEAD_DAYS];
    },
    [settings],
  );

  // EVERY filter change goes through here: it resets the page size (the
  // `lastDocumentsPage` fallback above depends on that) and drops a pending upload
  // deep link, which belonged to the previous view.
  const applyFilters = useCallback(
    (next: { status?: ComplianceStatusFilter; type?: number | '' }) => {
      if (next.status !== undefined) setStatusFilter(next.status);
      if (next.type !== undefined) setTypeFilter(next.type);
      setLimit(COMPLIANCE_PAGE_SIZE);
      setPendingUploadId(null);
    },
    [],
  );

  // A type filter must name a type the filter can offer — e.g. not one deleted,
  // or archived elsewhere while "Active only" is on. Otherwise the closed select
  // renders blank and the page can claim every type is archived.
  useEffect(() => {
    if (allTypes && typeFilter && !types.some((type) => type.id === typeFilter)) {
      applyFilters({ type: '' });
    }
  }, [allTypes, types, typeFilter, applyFilters]);

  // Group by type, keeping the server's type ordering (category ASC, name ASC) and
  // surfacing types with NOTHING filed as their own actionable card.
  const groups: TypeGroup[] = useMemo(() => {
    const byType = new Map<number, ComplianceDocument[]>();
    documents.forEach((document) => {
      const list = byType.get(document.document_type.id);
      if (list) list.push(document);
      else byType.set(document.document_type.id, [document]);
    });

    // With a type filter the page only holds that type's documents, so every other
    // type's card would falsely read "nothing filed" — show the filtered type only.
    const shownTypes = typeFilter ? types.filter((type) => type.id === typeFilter) : types;
    const ordered: TypeGroup[] = shownTypes.map((type) => ({
      type,
      documents: byType.get(type.id) ?? [],
    }));
    // A document whose type is missing from the list (e.g. an archived type under
    // "Including archived" before the catalogue refreshes) must still be reachable
    // — append it by its embedded type. Under "Active only" `documents` holds active
    // types only, so nothing archived can come through here.
    const seen = new Set(shownTypes.map((type) => type.id));
    documents.forEach((document) => {
      if (seen.has(document.document_type.id)) return;
      seen.add(document.document_type.id);
      ordered.push({
        type: document.document_type,
        documents: byType.get(document.document_type.id) ?? [],
      });
    });
    return ordered;
  }, [types, documents, typeFilter]);

  // Deep link from a compliance bell notification or a calendar row (see
  // getNotificationRoute / ComplianceCalendar.openItem): a document id expands that
  // document's history; a bare TYPE id means nothing has been filed for it at all,
  // so the create flow opens pre-selected on that type; an upload id opens that
  // document's upload step. Handled on EVERY navigation — the bell can link here
  // while this page is already mounted — and the state is cleared once consumed so
  // a reload or Back does not replay it.
  useEffect(() => {
    const link = location.state as {
      complianceDocumentId?: number;
      complianceDocumentTypeId?: number;
      complianceUploadDocumentId?: number;
    } | null;
    if (!link) return;
    const { complianceDocumentId, complianceDocumentTypeId, complianceUploadDocumentId } = link;
    if (
      complianceDocumentId == null &&
      complianceDocumentTypeId == null &&
      complianceUploadDocumentId == null
    ) {
      return;
    }
    // The link names one document or type — a type filter must not hide it.
    applyFilters({ type: '' });
    if (complianceDocumentId != null) {
      setExpandedDocumentId(complianceDocumentId);
      setEditingVersionId(null);
    }
    if (complianceDocumentTypeId != null) {
      setCreateTypeId(complianceDocumentTypeId);
      setCreateOpen(true);
    }
    if (complianceUploadDocumentId != null) setPendingUploadId(complianceUploadDocumentId);
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, location.search, location.hash, navigate, applyFilters]);

  useEffect(() => {
    if (pendingUploadId == null) return;
    const target = documents.find((document) => document.id === pendingUploadId);
    if (target) {
      setPendingUploadId(null);
      setUploadTarget({ id: target.id, title: target.title });
    } else if (currentDocumentsPage && !currentDocumentsPage.has_more) {
      // The whole list is here and the document is not in it (retired, or the
      // link is stale) — stop waiting rather than pop a modal much later.
      setPendingUploadId(null);
    }
  }, [pendingUploadId, documents, currentDocumentsPage]);

  const handleDownload = async (documentId: number, version: ComplianceVersion) => {
    setDownloadingVersionId(version.id);
    try {
      // 1. Resolve the link (this also writes the 'Download Version' activity row,
      // so it is never called speculatively).
      const link = await triggerDownloadLink({ documentId, versionId: version.id }).unwrap();
      if (link?.url) {
        window.open(link.url, '_blank', 'noopener,noreferrer');
        return;
      }
      // 2. Disk-driver fallback (url null): authenticated blob fetch of .../file.
      const blob = await triggerVersionBlob({ documentId, versionId: version.id }).unwrap();
      triggerBlobDownload(blob, link?.file_name || version.file_name);
    } catch (error: unknown) {
      logError(error, 'ComplianceDocuments.download');
      showToast(extractErrorMessage(error, L.TOAST.DOWNLOAD_ERROR), 'error');
    } finally {
      setDownloadingVersionId(null);
    }
  };

  const openCreate = (typeId: number | null) => {
    setCreateTypeId(typeId);
    setCreateOpen(true);
  };

  const isLoading = typesLoading || (!documentsPage && !documentsError);
  // Why "Add document" is unavailable, once the catalogue is known.
  const addBlockedReason =
    !allTypes || activeTypes.length > 0
      ? null
      : allTypes.length === 0
        ? L.EMPTY.NO_TYPES_TOOLTIP
        : L.EMPTY.ALL_ARCHIVED_TOOLTIP;
  // `has_more` is the server's own answer — never re-derived from the row count.
  // At the hard cap the remainder is only reachable by narrowing the filters.
  const hasMore = documentsPage?.has_more ?? false;
  const canLoadMore = hasMore && limit < COMPLIANCE_PAGE_SIZE_MAX;
  const isCapped = hasMore && limit >= COMPLIANCE_PAGE_SIZE_MAX;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 3, maxWidth: '1100px' }}>
      <Box>
        <Typography
          sx={{ fontSize: '32px', color: '#1A212B', fontFamily: C.FONT, fontWeight: 600 }}
        >
          {L.PAGE_TITLE}
        </Typography>
        <Typography sx={{ fontSize: '14px', color: '#6B7280', fontFamily: C.FONT }}>
          {L.PAGE_SUBTITLE}
        </Typography>
      </Box>

      <ComplianceNav />

      <Box sx={{ display: 'flex', alignItems: 'center', columnGap: 2, rowGap: 1, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: '120px' }} />
        <TextField
          select
          label={L.PAGING.TYPE_FILTER}
          value={typeFilter}
          onChange={(e) =>
            applyFilters({ type: e.target.value === '' ? '' : Number(e.target.value) })
          }
          size="small"
          // "All types" is the empty value: without displayEmpty the closed select
          // renders blank for it.
          SelectProps={{ displayEmpty: true }}
          InputLabelProps={{ shrink: true }}
          sx={{ ...COMPLIANCE_FIELD_SX, minWidth: '210px' }}
        >
          <MenuItem value="" sx={{ fontFamily: C.FONT, fontSize: '14px' }}>
            {L.PAGING.ALL_TYPES}
          </MenuItem>
          {types.map((type) => (
            <MenuItem key={type.id} value={type.id} sx={{ fontFamily: C.FONT, fontSize: '14px' }}>
              {type.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={L.FILTER.LABEL}
          value={statusFilter}
          onChange={(e) => {
            const next = e.target.value as ComplianceStatusFilter;
            // An archived type is not an option under "Active only" — drop it in the
            // same update rather than fetch once with a value it cannot display.
            const dropType =
              next === 'ACTIVE' && typeFilter && !activeTypes.some((t) => t.id === typeFilter);
            applyFilters({ status: next, ...(dropType ? { type: '' as const } : {}) });
          }}
          size="small"
          sx={{ ...COMPLIANCE_FIELD_SX, minWidth: '190px' }}
        >
          <MenuItem value="ACTIVE" sx={{ fontFamily: C.FONT, fontSize: '14px' }}>
            {L.FILTER.ACTIVE}
          </MenuItem>
          <MenuItem value="all" sx={{ fontFamily: C.FONT, fontSize: '14px' }}>
            {L.FILTER.ALL}
          </MenuItem>
        </TextField>
        {/* Nothing can be filed against an empty catalogue — the create modal
            would open on an empty type list, which is a dead end. */}
        <Tooltip title={addBlockedReason ?? ''}>
          <span>
            <StandardButton
              variant="primary"
              disabled={activeTypes.length === 0}
              onClick={() => openCreate(null)}
            >
              {L.ACTIONS.ADD_DOCUMENT}
            </StandardButton>
          </span>
        </Tooltip>
        {/* A hover-only reason is invisible on touch, so it is also stated in place
            (its own full-width line of the toolbar) — unless the empty-state alert
            below already says it. */}
        {addBlockedReason && groups.length > 0 && (
          <Typography
            sx={{
              flexBasis: '100%',
              fontSize: '12px',
              color: '#6B7280',
              fontFamily: C.FONT,
              textAlign: 'right',
            }}
          >
            {addBlockedReason}
          </Typography>
        )}
      </Box>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && (typesError || documentsError) && (
        <Alert severity="error">{L.TOAST.LOAD_ERROR}</Alert>
      )}

      {!isLoading && !typesError && !documentsError && groups.length === 0 && (
        <Alert
          severity="info"
          sx={{ fontFamily: C.FONT }}
          action={
            settingsPath ? (
              <StandardButton
                variant="outline"
                size="small"
                onClick={() => navigate(settingsPath)}
              >
                {allTypes?.length ? L.EMPTY.MANAGE_TYPES : L.EMPTY.SET_UP_TYPES}
              </StandardButton>
            ) : undefined
          }
        >
          {allTypes?.length ? L.EMPTY.ALL_ARCHIVED : L.EMPTY.NO_TYPES}
        </Alert>
      )}

      {!isLoading &&
        !typesError &&
        !documentsError &&
        groups.map(({ type, documents: typeDocuments }) => (
          <Box key={type.id} sx={{ ...COMPLIANCE_CARD_SX, p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography
                sx={{ fontSize: '18px', fontWeight: 600, color: '#1A212B', fontFamily: C.FONT }}
              >
                {type.name}
              </Typography>
              {type.category && (
                <Chip
                  label={type.category}
                  size="small"
                  sx={{ ...COMPLIANCE_CHIP_BASE_SX, backgroundColor: '#F3F4F6', color: '#4B5563' }}
                />
              )}
              <Chip
                label={type.is_required ? L.BADGE.REQUIRED : L.BADGE.OPTIONAL}
                size="small"
                sx={{
                  ...COMPLIANCE_CHIP_BASE_SX,
                  backgroundColor: type.is_required ? '#FEE2E2' : '#F3F4F6',
                  color: type.is_required ? '#B91C1C' : '#4B5563',
                }}
              />
              {type.status === 'ARCHIVED' && (
                <Chip
                  label={L.BADGE.ARCHIVED}
                  size="small"
                  sx={{ ...COMPLIANCE_CHIP_BASE_SX, backgroundColor: '#F3F4F6', color: '#4B5563' }}
                />
              )}
              <Box sx={{ flex: 1 }} />
              {type.default_validity_months && (
                <Typography sx={{ fontSize: '12px', color: '#6B7280', fontFamily: C.FONT }}>
                  {L.HINTS.RENEWAL_MONTHS(type.default_validity_months)}
                </Typography>
              )}
            </Box>

            {type.status === 'ARCHIVED' && (
              <Typography sx={{ fontSize: '12px', color: '#6B7280', fontFamily: C.FONT, mt: 1 }}>
                {L.HINTS.ARCHIVED_TYPE}
              </Typography>
            )}

            {/* A type with nothing filed is an ACTION, never a hidden gap — but
                ONLY when this page holds the whole list. The list is paged and
                ordered by valid_to, so a type's documents are scattered across
                pages: while `has_more` is true, an empty group means "not on this
                page", NOT "nothing filed". Claiming a filed licence is missing is
                the worst thing this screen could say. */}
            {typeDocuments.length === 0 &&
              (hasMore ? (
                <Typography
                  sx={{ fontSize: '13px', color: '#6B7280', fontFamily: C.FONT, mt: 2 }}
                >
                  {L.HINTS.NOT_ON_THIS_PAGE}
                </Typography>
              ) : (
                <Alert
                  severity={type.is_required ? 'warning' : 'info'}
                  sx={{ mt: 2, fontFamily: C.FONT }}
                  action={
                    type.status === 'ACTIVE' ? (
                      <StandardButton
                        variant="outline"
                        size="small"
                        onClick={() => openCreate(type.id)}
                      >
                        {L.ACTIONS.ADD_DOCUMENT}
                      </StandardButton>
                    ) : undefined
                  }
                >
                  {L.HINTS.NOTHING_FILED_TYPE}
                </Alert>
              ))}

            {typeDocuments.map((document) => {
              // `current_version` is the server's explicit pointer — never max(version_no).
              const current = document.current_version;
              const derived = deriveComplianceState(current, leadDaysForType(type.id));
              const chip = COMPLIANCE_STATE_CHIP[derived.state];
              const isExpanded = expandedDocumentId === document.id;
              const historyCount = Math.max(document.version_count - 1, 0);
              return (
                <Box
                  key={document.id}
                  sx={{ mt: 2, pt: 2, borderTop: '1px solid #F3F4F6' }}
                  data-testid={`compliance-document-${document.id}`}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                      sx={{ fontSize: '15px', fontWeight: 600, color: '#1A212B', fontFamily: C.FONT }}
                    >
                      {document.title}
                    </Typography>
                    {document.reference_number && (
                      <Typography sx={{ fontSize: '13px', color: '#6B7280', fontFamily: C.FONT }}>
                        {document.reference_number}
                      </Typography>
                    )}
                    {document.status === 'ARCHIVED' && (
                      <Chip
                        label={L.BADGE.ARCHIVED}
                        size="small"
                        sx={{
                          ...COMPLIANCE_CHIP_BASE_SX,
                          backgroundColor: '#F3F4F6',
                          color: '#4B5563',
                        }}
                      />
                    )}
                    <Chip
                      label={derived.label}
                      size="small"
                      sx={{
                        ...COMPLIANCE_CHIP_BASE_SX,
                        backgroundColor: chip.background,
                        color: chip.color,
                      }}
                    />
                  </Box>

                  {current ? (
                    // The version shown on a document row is the current one by
                    // definition, so the old "Current" chip was noise here (it still
                    // earns its place in version history, where rows differ).
                    // File identity leads; the validity window is the quieter second
                    // line rather than a third chip competing on the same row.
                    <Box sx={{ mt: 0.75 }}>
                      <Typography sx={{ fontSize: '13px', color: '#374151', fontFamily: C.FONT }}>
                        {`${L.HINTS.VERSION_NO(current.version_no)} · ${current.file_name}`}
                      </Typography>
                      <Typography sx={{ fontSize: '13px', color: '#6B7280', fontFamily: C.FONT }}>
                        {`${L.FIELDS.VALID_FROM} ${formatApiDate(current.valid_from)} · ${
                          L.FIELDS.VALID_TO
                        } ${current.valid_to ? formatApiDate(current.valid_to) : L.STATE.NO_EXPIRY}`}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography
                      sx={{ fontSize: '13px', color: '#B45309', fontFamily: C.FONT, mt: 0.75 }}
                    >
                      {L.HINTS.NOTHING_FILED}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    {/* Nothing new is filed against an archived type (see the
                        card's hint); its documents stay readable and editable. */}
                    {type.status === 'ACTIVE' && (
                      <StandardButton
                        variant="secondary"
                        size="small"
                        startIcon={<UploadFileOutlinedIcon sx={{ fontSize: 18 }} />}
                        onClick={() => setUploadTarget({ id: document.id, title: document.title })}
                      >
                        {current ? L.ACTIONS.UPLOAD_VERSION : L.ACTIONS.FILE_FIRST_VERSION}
                      </StandardButton>
                    )}
                    {current && (
                      <StandardButton
                        variant="text"
                        size="small"
                        startIcon={<DownloadOutlinedIcon sx={{ fontSize: 18 }} />}
                        disabled={downloadingVersionId === current.id}
                        onClick={() => handleDownload(document.id, current)}
                      >
                        {L.ACTIONS.DOWNLOAD}
                      </StandardButton>
                    )}
                    {/* The two edit actions are near-homonyms ("Edit version
                        details" vs "Edit document") and are both secondary to
                        filing a version, so they live behind one overflow menu
                        instead of widening the row. */}
                    <DocumentRowMenu
                      onEditVersion={
                        current
                          ? () => {
                              setExpandedDocumentId(document.id);
                              setEditingVersionId(current.id);
                            }
                          : undefined
                      }
                      onEditDocument={() => setEditTarget(document)}
                    />

                    {/* History is a disclosure, not an action — it sits apart from
                        the action cluster, at the far end of the row. */}
                    <Box sx={{ flex: 1 }} />
                    {document.version_count > 0 && (
                      <StandardButton
                        variant="text"
                        size="small"
                        endIcon={
                          <ExpandMoreIcon
                            sx={{
                              fontSize: 18,
                              transform: isExpanded ? 'rotate(180deg)' : 'none',
                              transition: 'transform 200ms',
                            }}
                          />
                        }
                        onClick={() => {
                          setExpandedDocumentId(isExpanded ? null : document.id);
                          setEditingVersionId(null);
                        }}
                      >
                        {isExpanded
                          ? L.ACTIONS.HIDE_HISTORY
                          : historyCount > 0
                            ? L.ACTIONS.SHOW_HISTORY(historyCount)
                            : L.HINTS.VERSION_COUNT(document.version_count)}
                      </StandardButton>
                    )}
                  </Box>

                  <Collapse in={isExpanded} timeout={200} unmountOnExit>
                    <VersionHistory
                      documentId={document.id}
                      editingVersionId={editingVersionId}
                      onEditingVersionChange={setEditingVersionId}
                      onDownload={(version) => handleDownload(document.id, version)}
                      onToast={showToast}
                    />
                  </Collapse>
                </Box>
              );
            })}
          </Box>
        ))}

      {!isLoading && !typesError && !documentsError && (canLoadMore || isCapped) && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {canLoadMore ? (
            <>
              <StandardButton
                variant="secondary"
                size="small"
                disabled={documentsFetching}
                onClick={() =>
                  setLimit((current) =>
                    Math.min(current + COMPLIANCE_PAGE_SIZE, COMPLIANCE_PAGE_SIZE_MAX),
                  )
                }
              >
                {L.PAGING.LOAD_MORE}
              </StandardButton>
              {totalDocuments !== null && (
                <Typography sx={{ fontSize: '12px', color: '#6B7280', fontFamily: C.FONT }}>
                  {L.PAGING.showing(documents.length, totalDocuments)}
                </Typography>
              )}
            </>
          ) : (
            <Alert severity="info" sx={{ fontFamily: C.FONT, width: '100%' }}>
              {totalDocuments === null
                ? L.PAGING.documentsCappedUncounted(documents.length)
                : L.PAGING.documentsCapped(documents.length, totalDocuments)}
            </Alert>
          )}
        </Box>
      )}

      <CreateDocumentModal
        open={createOpen}
        types={activeTypes}
        initialTypeId={createTypeId}
        onClose={() => setCreateOpen(false)}
        onToast={showToast}
        // Two-step create: hand the empty document straight to the upload step so it
        // is only briefly in the "nothing filed" state.
        onCreated={(id, title) => setUploadTarget({ id, title })}
      />

      <EditDocumentModal
        open={editTarget !== null}
        document={editTarget}
        onClose={() => setEditTarget(null)}
        onToast={showToast}
      />

      <UploadVersionModal
        open={uploadTarget !== null}
        documentId={uploadTarget?.id ?? null}
        documentTitle={uploadTarget?.title ?? ''}
        onClose={() => setUploadTarget(null)}
        onToast={showToast}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          severity={toast.severity}
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ComplianceDocuments;
