import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { getAdminStorageData } from '../api.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { formatBytes } from '../types.ts'
import { deleteUploadAction } from './api.ts'
import * as css from '../style.css'

export const route = '/admin/storage'

export default async function AdminStorageView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q') ?? ''
  const group = url.searchParams.get('group') ?? 'all'
  const data = await getAdminStorageData({ q, group })
  const meterClass = data.quotaPercent >= 90
    ? `${css.meterFill} ${css.meterDanger}`
    : data.quotaPercent >= 70
      ? `${css.meterFill} ${css.meterWarn}`
      : `${css.meterFill} ${css.meterOk}`

  return (
    <AdminLayout
      title='Storage'
      subtitle={`${formatBytes(data.totalBytes)} used`}
      activePath='/admin/storage'
      admin={admin}
      headerActions={
        <a href='/admin/settings/storage' class={css.ghostBtn}>
          <Icon name='sliders-horizontal' size={14} />
          <span>Storage policy</span>
        </a>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Media & Storage</h1>
          <p class={css.pageSubtitle}>
            Inspect stored uploads, review quota utilization by type, and remove obsolete files.
          </p>
        </div>
      </div>

      <section class={css.card}>
        <div class={css.cardPad}>
          <div class={css.kvRow}>
            <div class={css.personMeta}>
              <span class={css.cardTitle}>
                {formatBytes(data.totalBytes)} of {data.quotaGb} GB quota
              </span>
              <span class={css.hint}>
                {data.totalCount} stored files · max {data.maxUploadMb} MB per file · image optimization {data.autoOptimize ? 'on' : 'off'}
              </span>
            </div>
            <span class={css.mono}>{data.quotaPercent.toFixed(1)}%</span>
          </div>
          <div class={css.meter}>
            <div class={meterClass} style={`width:${Math.max(data.totalBytes > 0 ? 1 : 0, data.quotaPercent)}%`} />
          </div>
          <div class={css.breakdownGrid}>
            {[
              { id: 'images', label: 'Images', icon: 'image', stat: data.breakdown.images },
              { id: 'documents', label: 'Documents', icon: 'file-text', stat: data.breakdown.documents },
              { id: 'audio', label: 'Audio', icon: 'broadcast', stat: data.breakdown.audio },
              { id: 'other', label: 'Other', icon: 'folder', stat: data.breakdown.other }
            ].map((item) => (
              <a
                href={item.id === group ? '/admin/storage' : `/admin/storage?group=${item.id}`}
                class={css.breakdownItem}
              >
                <div class={css.kpiTop}>
                  <span>{item.label}</span>
                  <Icon name={item.icon} size={13} />
                </div>
                <span class={css.cardTitle}>{formatBytes(item.stat.bytes)}</span>
                <span class={css.mono}>{item.stat.count} files</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div class={css.toolbar}>
        <nav class={css.tabBar} aria-label='File type filters'>
          {[
            { id: 'all', label: 'All', count: data.totalCount },
            { id: 'images', label: 'Images', count: data.breakdown.images.count },
            { id: 'documents', label: 'Documents', count: data.breakdown.documents.count },
            { id: 'audio', label: 'Audio', count: data.breakdown.audio.count },
            { id: 'other', label: 'Other', count: data.breakdown.other.count }
          ].map((tab) => (
            <a
              href={tab.id === 'all' ? '/admin/storage' : `/admin/storage?group=${tab.id}`}
              class={group === tab.id ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        <form method='get' action='/admin/storage' class={css.searchForm}>
          {group !== 'all' ? <input type='hidden' name='group' value={group} /> : null}
          <label class={css.searchWrap}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Filter filename or type...'
              class={css.searchInput}
            />
          </label>
          <button type='submit' class={css.ghostBtn}>Filter</button>
        </form>
      </div>

      <section class={css.card}>
        <div class={`${css.listHead} ${css.uploadRowCols}`}>
          <span />
          <span>File</span>
          <span class={css.hideMd}>Type</span>
          <span class={css.hideMd}>Size</span>
          <span class={css.hideMd}>Added</span>
          <span />
        </div>
        <div class={css.list}>
          {data.uploads.length === 0 ? (
            <div class={css.empty}>
              <Icon name='hard-drives' size={22} />
              <div class={css.emptyTitle}>No uploads match this filter</div>
              <span class={css.hint}>Stored avatars, banners, and attachments will appear here.</span>
            </div>
          ) : (
            data.uploads.map((file) => {
              const isImage = file.mime_type.startsWith('image/')
              const safeHref = `/uploads/${encodeURIComponent(file.key)}`
              return (
                <div class={`${css.listRow} ${css.uploadRowCols}`}>
                  {isImage ? (
                    <img
                      src={safeHref}
                      alt={file.filename}
                      class={css.thumb}
                      loading='lazy'
                    />
                  ) : (
                    <div class={css.thumbPlaceholder}>
                      <Icon name='file-text' size={16} />
                    </div>
                  )}
                  <div class={css.personMeta}>
                    <a href={safeHref} target='_blank' rel='noreferrer' class={css.personName}>
                      {file.filename}
                    </a>
                    <span class={css.personSub}>
                      {file.width && file.height ? `${file.width}×${file.height} · ` : ''}
                      {file.key.slice(0, 18)}…
                    </span>
                  </div>
                  <span class={`${css.badge} ${css.hideMd}`}>{file.mime_type}</span>
                  <span class={`${css.mono} ${css.hideMd}`}>{formatBytes(file.size)}</span>
                  <span class={`${css.mono} ${css.hideMd}`}>
                    {file.created_at.slice(0, 10)}
                  </span>
                  <div class={css.rowActions}>
                    <Form action={deleteUploadAction}>
                      <input type='hidden' name='upload_id' value={String(file.id)} />
                      <button type='submit' class={`${css.dangerBtn} ${css.btnSm}`}>
                        Delete
                      </button>
                    </Form>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
