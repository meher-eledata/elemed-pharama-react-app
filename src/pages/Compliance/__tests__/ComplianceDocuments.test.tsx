import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../../redux/slices/authSlice';
import { complianceApi } from '../../../redux/slices/complianceApi';
import ComplianceDocuments from '../ComplianceDocuments';

const types = [
  { id: 1, key: 'pharmacy_licence', name: 'Pharmacy Licence', description: null, category: 'Licence', is_required: true, default_validity_months: null, status: 'ACTIVE', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
  { id: 2, key: 'ndps_licence', name: 'NDPS Licence', description: null, category: 'Licence', is_required: true, default_validity_months: 12, status: 'ACTIVE', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
];
const version = { id: 10, document_id: 5, version_no: 2, file_name: 'licence.pdf', file_type: 'application/pdf', size_bytes: 2048, valid_from: '2026-01-01', valid_to: null, issued_by: 'Drug Control', notes: null, uploaded_by: 3, uploaded_by_username: 'r.patel', uploaded_at: '2026-01-02T10:00:00Z', is_current: true };
const documents = [
  { id: 5, title: 'Pharmacy Licence', reference_number: 'PL-1', status: 'ACTIVE', notes: null, created_by: 1, created_by_username: 'a.owner', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-02T00:00:00Z', document_type: { id: 1, key: 'pharmacy_licence', name: 'Pharmacy Licence', category: 'Licence', is_required: true, default_validity_months: null, status: 'ACTIVE' }, current_version_id: 10, current_version: version, version_count: 2 },
];

beforeEach(() => {
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    const body = url.includes('document-types') ? types
      : url.includes('notification-settings') ? { lead_days: [60, 30, 7], is_default: true, overrides: [] }
      : url.includes('/documents/5') ? {
          ...documents[0],
          versions: [version, { ...version, id: 9, version_no: 1, is_current: false, valid_to: '2025-12-31', file_name: 'old.pdf', uploaded_by_username: null }],
          versions_page: { total: 2, limit: 50, offset: 0, has_more: false },
        }
      : { documents, total: documents.length, limit: 50, offset: 0, has_more: false };
    return { ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), json: async () => body, text: async () => JSON.stringify(body), clone() { return this; } } as any;
  }) as any;
});

const renderPage = () => {
  const store = configureStore({
    reducer: { auth: authReducer, [complianceApi.reducerPath]: complianceApi.reducer },
    middleware: (gdm) => gdm().concat(complianceApi.middleware),
  });
  return render(
    <Provider store={store}>
      <MemoryRouter><ComplianceDocuments /></MemoryRouter>
    </Provider>,
  );
};

const json = (body: unknown) => ({
  ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }),
  json: async () => body, text: async () => JSON.stringify(body), clone() { return this; },
}) as any;
const SETTINGS = { lead_days: [60, 30, 7], is_default: true, overrides: [] };
const params = (url: string) => new URL(url, 'http://x').searchParams;
// `count` filed documents of one type, ids from `start`.
const docsOfType = (typeId: number, name: string, count: number, start: number) =>
  Array.from({ length: count }, (_, i) => ({
    ...documents[0],
    id: start + i,
    title: `${name} ${i}`,
    document_type: { ...documents[0].document_type, id: typeId, name },
  }));
const NOTHING_FILED = 'Nothing has been filed for this document type yet.';

it('renders grouped documents, the nothing-filed action and the version history', async () => {
  renderPage();
  expect(await screen.findByText('NDPS Licence')).toBeInTheDocument();
  expect(await screen.findByText('Nothing has been filed for this document type yet.')).toBeInTheDocument();
  expect(await screen.findByText('Does not expire')).toBeInTheDocument();
  fireEvent.click(await screen.findByText('Show 1 earlier version'));
  await waitFor(() => expect(screen.getByText('Version 1')).toBeInTheDocument());
  // The "Current" badge lives in version history, where rows differ. The document
  // row itself shows only its current version, so a badge there said nothing.
  expect(screen.getAllByText('Current').length).toBeGreaterThan(0);
  expect(screen.getByText('Superseded')).toBeInTheDocument();
  expect(screen.getByText('old.pdf (2 KB)')).toBeInTheDocument();
});

it('keeps both edit actions behind the row overflow menu, distinctly labelled', async () => {
  renderPage();
  await screen.findByTestId('compliance-document-5');

  // Neither edit action crowds the row until the menu is opened.
  expect(screen.queryByText('Edit version details')).not.toBeInTheDocument();
  expect(screen.queryByText('Edit document')).not.toBeInTheDocument();

  fireEvent.click(screen.getAllByLabelText('More actions')[0]);

  // Both are reachable, and neither is the bare "Edit details" that used to read
  // as a near-homonym of the document action sitting next to it.
  expect(await screen.findByText('Edit version details')).toBeInTheDocument();
  expect(screen.getByText('Edit document')).toBeInTheDocument();
});

it('never renders a truncated list as complete, and loads the next page', async () => {
  // A FULL page (50 rows) means the server may hold more behind the limit.
  const page = Array.from({ length: 50 }, (_, i) => ({
    ...documents[0],
    id: 100 + i,
    title: `Licence ${i}`,
  }));
  const requested: string[] = [];
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    requested.push(url);
    const body = url.includes('document-types')
      ? types
      : url.includes('notification-settings')
        ? { lead_days: [60, 30, 7], is_default: true, overrides: [] }
        : { documents: page, total: 120, limit: 50, offset: 0, has_more: true };
    return {
      ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => body, text: async () => JSON.stringify(body), clone() { return this; },
    } as any;
  }) as any;

  renderPage();
  expect(await screen.findByText('Showing 50 of 120')).toBeInTheDocument();
  // The first request is explicit about the page it asked for.
  expect(requested.some((url) => url.includes('limit=50') && url.includes('offset=0'))).toBe(true);

  fireEvent.click(screen.getByText('Load more'));
  await waitFor(() => expect(requested.some((url) => url.includes('limit=100'))).toBe(true));
});

it('offers make-current to any member (staff included)', async () => {
  renderPage();
  fireEvent.click(await screen.findByText('Show 1 earlier version'));
  const makeCurrent = await screen.findByText('Make current');
  // Version-in-force is member-level — the control is live for a staff user.
  expect(makeCurrent.closest('button')).not.toBeDisabled();
});

it('names the uploader, falling back to the id when the join could not resolve it', async () => {
  renderPage();
  fireEvent.click(await screen.findByText('Show 1 earlier version'));
  // Current version: joined username.
  expect(await screen.findByText('r.patel')).toBeInTheDocument();
  // Older version: null username (deleted user, or one outside this org) -> raw id.
  expect(screen.getByText('User #3')).toBeInTheDocument();
});

it('opens the upload modal with valid_to marked optional', async () => {
  renderPage();
  fireEvent.click(await screen.findByText('Upload new version'));
  expect(await screen.findByText('Upload a new version')).toBeInTheDocument();
  expect(screen.getByText('Optional — leave blank if this document does not expire.')).toBeInTheDocument();
});

// Lambda's 6 MB payload limit (after base64) means about 4.4 MB of file can ever
// arrive, so a 20 MB promise was a lie: anything over 4 MB is stopped here.
it('rejects a file over 4 MB before uploading it', async () => {
  renderPage();
  fireEvent.click(await screen.findByText('Upload new version'));
  expect(await screen.findByText('PDF, JPG or PNG. Maximum 4 MB.')).toBeInTheDocument();
  const tooBig = new File(['x'], 'scan.pdf', { type: 'application/pdf' });
  Object.defineProperty(tooBig, 'size', { value: 4 * 1024 * 1024 + 1 });
  fireEvent.change(screen.getByTestId('compliance-file-input'), { target: { files: [tooBig] } });
  expect(
    screen.getByText('File too large, max 4 MB. Choose a smaller file or a lower-resolution scan.'),
  ).toBeInTheDocument();
  expect(screen.getByText('No file chosen')).toBeInTheDocument();
});

// A pharmacy's catalogue now starts EMPTY, a state this page had never rendered.
it('points an empty catalogue at setup and cannot start a dead-end create', async () => {
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    const body = url.includes('document-types') ? []
      : url.includes('notification-settings') ? { lead_days: [60, 30, 7], is_default: true, overrides: [] }
      : { documents: [], total: 0, limit: 50, offset: 0, has_more: false };
    return { ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), json: async () => body, text: async () => JSON.stringify(body), clone() { return this; } } as any;
  }) as any;
  renderPage();

  expect(
    await screen.findByText(
      'No document types are set up yet. Add the documents this pharmacy keeps, then file them here.',
    ),
  ).toBeInTheDocument();
  // Nothing can be filed against an empty catalogue, so the create flow is closed.
  expect(screen.getByText('Add document').closest('button')).toBeDisabled();
  // No "0 of 0" paging line on an empty list.
  expect(screen.queryByText(/Showing/)).not.toBeInTheDocument();
});

// H3: with the type filter on one type, the page only holds that type's documents.
// Every other type's card used to read "Nothing has been filed for this document
// type yet." — a false claim about a licence that IS filed (and an invitation to
// file a duplicate through its Add button).
it('hides the other types while a type filter is applied, never claiming they are unfiled', async () => {
  const ndpsDocument = {
    ...documents[0],
    id: 6,
    title: 'NDPS Licence',
    reference_number: 'NDPS/KA/2026/4471',
    document_type: { ...documents[0].document_type, id: 2, key: 'ndps_licence', name: 'NDPS Licence' },
  };
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    const all = [documents[0], ndpsDocument];
    const typeId = new URL(url, 'http://x').searchParams.get('type_id');
    const page = typeId ? all.filter((d) => String(d.document_type.id) === typeId) : all;
    const body = url.includes('document-types') ? types
      : url.includes('notification-settings') ? { lead_days: [60, 30, 7], is_default: true, overrides: [] }
      : { documents: page, total: page.length, limit: 50, offset: 0, has_more: false };
    return { ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), json: async () => body, text: async () => JSON.stringify(body), clone() { return this; } } as any;
  }) as any;
  renderPage();
  await screen.findByText('NDPS/KA/2026/4471');

  // The closed filter names its value instead of rendering blank.
  const filter = screen.getByRole('combobox', { name: 'Document type' });
  expect(filter).toHaveTextContent('All types');

  // A type with a filed document offers its upload, not a second "Add document".
  expect(screen.getAllByRole('button', { name: 'Add document' })).toHaveLength(1);

  fireEvent.mouseDown(filter);
  fireEvent.click(await screen.findByRole('option', { name: 'Pharmacy Licence' }));

  expect(await screen.findByTestId('compliance-document-5')).toBeInTheDocument();
  expect(screen.queryByText('NDPS/KA/2026/4471')).not.toBeInTheDocument();
  expect(screen.queryByText('NDPS Licence')).not.toBeInTheDocument();
  expect(screen.queryByText('Nothing has been filed for this document type yet.')).not.toBeInTheDocument();
});

// Every type archived while documents are still ACTIVE: "Active only" must not list
// archived types, the empty state must not claim nothing is set up, nothing new can
// be filed against an archived type, and the disabled Add says why.
it('handles a catalogue where every type is archived consistently', async () => {
  const archivedTypes = types.map((type) => ({ ...type, status: 'ARCHIVED' }));
  const archivedDocuments = documents.map((d) => ({
    ...d,
    document_type: { ...d.document_type, status: 'ARCHIVED' },
  }));
  const requested: string[] = [];
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    requested.push(url);
    const body = url.includes('document-types') ? archivedTypes
      : url.includes('notification-settings') ? { lead_days: [60, 30, 7], is_default: true, overrides: [] }
      : { documents: archivedDocuments, total: 1, limit: 50, offset: 0, has_more: false };
    return { ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), json: async () => body, text: async () => JSON.stringify(body), clone() { return this; } } as any;
  }) as any;
  renderPage();

  expect(await screen.findByText(/^Every document type is archived\. Restore a type to file/)).toBeInTheDocument();
  expect(screen.queryByText(/No document types are set up yet/)).not.toBeInTheDocument();
  expect(screen.queryByTestId('compliance-document-5')).not.toBeInTheDocument();
  expect(requested.some((url) => url.includes('document-types?status=all'))).toBe(true);

  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Show' }));
  fireEvent.click(await screen.findByRole('option', { name: 'Including archived' }));

  expect(await screen.findByTestId('compliance-document-5')).toBeInTheDocument();
  expect(screen.queryByText('Upload new version')).not.toBeInTheDocument();
  expect(screen.getByText('Add document').closest('button')).toBeDisabled();
  expect(
    screen.getByText('Every document type is archived. Restore a type before filing a document.'),
  ).toBeInTheDocument();
});

// Bell deep links. They used to be read once, on first mount: a bell click while
// already on this page did nothing, and the router state outlived its use, so a
// reload re-opened the same modal.
describe('deep links', () => {
  const LocationState: React.FC = () => (
    <div data-testid="location-state">{JSON.stringify(useLocation().state)}</div>
  );
  const BellLink: React.FC<{ state: unknown }> = ({ state }) => {
    const navigate = useNavigate();
    return <button onClick={() => navigate('/compliance/documents', { state })}>bell</button>;
  };
  const renderAt = (initialState: unknown, bellState: unknown = null) => {
    const store = configureStore({
      reducer: { auth: authReducer, [complianceApi.reducerPath]: complianceApi.reducer },
      middleware: (gdm) => gdm().concat(complianceApi.middleware),
    });
    return render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[{ pathname: '/compliance/documents', state: initialState }]}>
          <Routes>
            <Route
              path="/compliance/documents"
              element={
                <>
                  <ComplianceDocuments />
                  <LocationState />
                  <BellLink state={bellState} />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
  };

  it('opens the upload step on arrival and clears the router state', async () => {
    renderAt({ complianceUploadDocumentId: 5 });
    expect(await screen.findByText('Upload a new version')).toBeInTheDocument();
    expect(screen.getByTestId('location-state')).toHaveTextContent('null');
  });

  it('follows a link while the page is already open, every time', async () => {
    renderAt(null, { complianceDocumentId: 5 });
    await screen.findByTestId('compliance-document-5');
    expect(screen.queryByText('Hide version history')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('bell'));
    expect(await screen.findByText('Hide version history')).toBeInTheDocument();
    expect(screen.getByTestId('location-state')).toHaveTextContent('null');

    // Collapse it, then follow the same link again.
    fireEvent.click(screen.getByText('Hide version history'));
    await waitFor(() => expect(screen.queryByText('Hide version history')).not.toBeInTheDocument());
    fireEvent.click(screen.getByText('bell'));
    expect(await screen.findByText('Hide version history')).toBeInTheDocument();
  });

  // S1: filter -> Load more -> deep link. The link clears the type filter; if it
  // kept the grown limit, the filtered type's rows (a COMPLETE page, has_more false)
  // would render under "All types" and every other type would read "nothing filed"
  // until the refetch landed.
  it('does not flash "nothing filed" when a link arrives after Load more on a filtered list', async () => {
    const pharmacy = docsOfType(1, 'Pharmacy Licence', 60, 100);
    const ndps = docsOfType(2, 'NDPS Licence', 1, 300);
    let allTypesRequested = false;
    global.fetch = jest.fn((input: any) => {
      const url = typeof input === 'string' ? input : input.url;
      if (url.includes('document-types')) return Promise.resolve(json(types));
      if (url.includes('notification-settings')) return Promise.resolve(json(SETTINGS));
      const q = params(url);
      if (q.get('type_id') === '1') {
        const limit = Number(q.get('limit'));
        return Promise.resolve(
          json({ documents: pharmacy.slice(0, limit), total: 60, limit, offset: 0, has_more: limit < 60 }),
        );
      }
      // Any further unfiltered page (e.g. the grown limit the bug kept) never lands.
      if (allTypesRequested) return new Promise(() => {});
      allTypesRequested = true;
      return Promise.resolve(
        json({ documents: [pharmacy[0], ...ndps], total: 2, limit: 50, offset: 0, has_more: false }),
      );
    }) as any;
    renderAt(null, { complianceDocumentId: 100 });
    await screen.findByText('Pharmacy Licence 0');

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Document type' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Pharmacy Licence' }));
    fireEvent.click(await screen.findByText('Load more'));
    expect(await screen.findByText('Pharmacy Licence 59')).toBeInTheDocument();

    // The link resets the page size too, so the cached unfiltered first page is
    // what renders — NDPS shows its filed licence, never "nothing filed".
    fireEvent.click(screen.getByText('bell'));
    expect(await screen.findByText('NDPS Licence 0')).toBeInTheDocument();
    expect(screen.queryByText(NOTHING_FILED)).not.toBeInTheDocument();
    expect(screen.queryByText('Pharmacy Licence 59')).not.toBeInTheDocument();
  });

  it('opens the create flow on the linked type', async () => {
    renderAt(null, { complianceDocumentTypeId: 2 });
    await screen.findByTestId('compliance-document-5');
    fireEvent.click(screen.getByText('bell'));
    expect(await screen.findByText('Add a compliance document')).toBeInTheDocument();
  });
});

// S4: while the FILTERED response is in flight, the page must not render the
// previous filter's rows (where every other type reads "nothing filed").
it('never shows "nothing filed" while a filtered page is loading', async () => {
  const ndps = docsOfType(2, 'NDPS Licence', 1, 6);
  let releaseFiltered: (() => void) | null = null;
  global.fetch = jest.fn((input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('document-types')) return Promise.resolve(json(types));
    if (url.includes('notification-settings')) return Promise.resolve(json(SETTINGS));
    if (params(url).get('type_id') === '1') {
      return new Promise((resolve) => {
        releaseFiltered = () =>
          resolve(json({ documents: [documents[0]], total: 1, limit: 50, offset: 0, has_more: false }));
      });
    }
    return Promise.resolve(
      json({ documents: [documents[0], ...ndps], total: 2, limit: 50, offset: 0, has_more: false }),
    );
  }) as any;
  renderPage();
  await screen.findByText('NDPS Licence 0');

  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Document type' }));
  fireEvent.click(await screen.findByRole('option', { name: 'Pharmacy Licence' }));

  await waitFor(() => expect(releaseFiltered).not.toBeNull());
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
  expect(screen.queryByText(NOTHING_FILED)).not.toBeInTheDocument();
  expect(screen.queryByText('NDPS Licence 0')).not.toBeInTheDocument();

  releaseFiltered!();
  expect(await screen.findByTestId('compliance-document-5')).toBeInTheDocument();
  expect(screen.queryByText(NOTHING_FILED)).not.toBeInTheDocument();
});

// S4: "Load more" is the one case where the previous rows SHOULD stay — same
// filters, a bigger page — so the list does not blink away while it loads.
it('keeps the loaded rows on screen while "Load more" fetches', async () => {
  const firstPage = docsOfType(1, 'Pharmacy Licence', 50, 100);
  global.fetch = jest.fn((input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('document-types')) return Promise.resolve(json(types));
    if (url.includes('notification-settings')) return Promise.resolve(json(SETTINGS));
    if (params(url).get('limit') === '100') return new Promise(() => {});
    return Promise.resolve(json({ documents: firstPage, total: 120, limit: 50, offset: 0, has_more: true }));
  }) as any;
  renderPage();
  await screen.findByText('Showing 50 of 120');

  fireEvent.click(screen.getByText('Load more'));
  await waitFor(() => expect(screen.getByText('Load more').closest('button')).toBeDisabled());
  expect(screen.getByText('Pharmacy Licence 0')).toBeInTheDocument();
  expect(screen.getByText('Pharmacy Licence 49')).toBeInTheDocument();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});

// S2: "Active only" asks the server to drop archived TYPES, so `total` and
// `has_more` describe what is on screen. "Including archived" does not.
it('asks the server for active types only under "Active only"', async () => {
  const requested: string[] = [];
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    requested.push(url);
    if (url.includes('document-types')) return json(types);
    if (url.includes('notification-settings')) return json(SETTINGS);
    return json({ documents, total: 1, limit: 50, offset: 0, has_more: false });
  }) as any;
  renderPage();
  await screen.findByTestId('compliance-document-5');
  const listCalls = () => requested.filter((url) => url.includes('compliance/documents?'));
  expect(listCalls().every((url) => params(url).get('type_status') === 'ACTIVE')).toBe(true);

  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Show' }));
  fireEvent.click(await screen.findByRole('option', { name: 'Including archived' }));
  await waitFor(() =>
    expect(listCalls().some((url) => params(url).get('status') === 'all')).toBe(true),
  );
  const archivedView = listCalls().filter((url) => params(url).get('status') === 'all');
  expect(archivedView.every((url) => !params(url).has('type_status'))).toBe(true);
});

// S2 guard: a backend that predates `type_status` ignores it, so archived-type
// rows still arrive and its `total` counts them. They stay hidden and no count is
// claimed that the rows on screen contradict.
it('claims no count when an older backend returns archived-type rows anyway', async () => {
  const active = docsOfType(1, 'Pharmacy Licence', 49, 100);
  const archived = docsOfType(2, 'Old Permit', 1, 200).map((d) => ({
    ...d,
    document_type: { ...d.document_type, status: 'ARCHIVED' },
  }));
  global.fetch = jest.fn(async (input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('document-types')) return json(types);
    if (url.includes('notification-settings')) return json(SETTINGS);
    return json({ documents: [...active, ...archived], total: 120, limit: 50, offset: 0, has_more: true });
  }) as any;
  renderPage();
  await screen.findByText('Pharmacy Licence 0');
  expect(screen.queryByText('Old Permit 0')).not.toBeInTheDocument();
  expect(screen.getByText('Load more')).toBeInTheDocument();
  expect(screen.queryByText(/Showing \d+ of 120/)).not.toBeInTheDocument();
});
