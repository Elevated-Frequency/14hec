import { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { api } from '@/data/api'
import type { CollectionDetail as CollectionDetailType } from '@/types'
import Badge, { type BadgeVariant } from '@/components/design-system/atoms/Badge'
import Button from '@/components/design-system/atoms/Button'
import Skeleton from '@/components/design-system/atoms/Skeleton'
import Text from '@/components/design-system/atoms/Text'
import Type from '@/components/design-system/atoms/Type'
import DetailLinkList from '@/components/design-system/components/DetailLinkList'
import EmptyState from '@/components/design-system/components/EmptyState'
import ResourceBoundary from '@/components/design-system/components/ResourceBoundary'
import GlassPanelHeader from '@/components/design-system/components/headers/GlassPanelHeader'
import PageLayout from '@/components/design-system/layouts/PageLayout'
import { useResource } from '@/components/design-system/hooks/useResource'

type CollectionMode = 'view' | 'new' | 'edit'

const COLOR_OPTIONS = [
  { value: 'botanical', label: 'Botanical', bg: 'rgba(74, 222, 128, 0.1)', border: 'rgba(74, 222, 128, 0.15)', text: 'text-botanical-400' },
  { value: 'celestial', label: 'Celestial', bg: 'rgba(124, 94, 237, 0.1)', border: 'rgba(124, 94, 237, 0.15)', text: 'text-celestial-400' },
  { value: 'gold', label: 'Gold', bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.15)', text: 'text-gold-400' },
  { value: 'heart', label: 'Heart', bg: 'rgba(244, 63, 94, 0.1)', border: 'rgba(244, 63, 94, 0.15)', text: 'text-rose-400' },
  { value: 'mind', label: 'Mind', bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.15)', text: 'text-blue-400' },
] as const

const ICON_OPTIONS = ['☘', '♡', '★', '✦', '❁', '⚗', '☉', '☄', '☸', '☽']

function getColorStyle(color: string) {
  return COLOR_OPTIONS.find(c => c.value === color) || COLOR_OPTIONS[0]
}

export default function CollectionDetail() {
  const navigate = useNavigate()
  const { id: idParam } = useParams<{ id?: string }>()
  const { pathname } = useLocation()

  const id = idParam ? Number(idParam) : null
  const collectionMode: CollectionMode =
    pathname === '/collections/new'
      ? 'new'
      : pathname.endsWith('/edit') && id !== null
        ? 'edit'
        : 'view'

  const { resource, retry } = useResource(
    () => (id === null ? Promise.resolve(null) : api.getCollectionById(id)),
    [id],
  )
  const detail = resource.status === 'loaded' ? resource.data : null

  // Form state
  const [formName, setFormName] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formIcon, setFormIcon] = useState('☘')
  const [formColor, setFormColor] = useState('botanical')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null)

  function resetForm() {
    setFormName('')
    setFormDescription('')
    setFormIcon('☘')
    setFormColor('botanical')
    setEditingId(null)
  }

  // Clear the form when arriving at /collections/new
  useEffect(() => {
    if (collectionMode === 'new') resetForm()
  }, [collectionMode])

  // Populate the edit form once detail loads
  useEffect(() => {
    if (collectionMode === 'edit' && detail && editingId !== detail.id) {
      setEditingId(detail.id)
      setFormName(detail.name)
      setFormDescription(detail.description || '')
      setFormIcon(detail.icon || '☘')
      setFormColor(detail.color || 'botanical')
    }
  }, [collectionMode, detail, editingId])

  async function saveCollection() {
    if (!formName.trim()) return
    setSaving(true)
    try {
      const data = {
        name: formName.trim(),
        description: formDescription.trim() || null,
        icon: formIcon,
        color: formColor
      }

      if (collectionMode === 'edit' && editingId) {
        await api.updateCollection(editingId, data)
        resetForm()
        navigate(`/collections/${editingId}`)
      } else {
        const result = await api.createCollection(data)
        resetForm()
        navigate(`/collections/${result.id}`)
      }
    } catch (err) {
      console.error('Failed to save collection:', err)
    } finally {
      setSaving(false)
    }
  }

  async function deleteCollection(collId: number) {
    try {
      await api.deleteCollection(collId)
      setShowDeleteConfirm(null)
      navigate('/collections')
    } catch (err) {
      console.error('Failed to delete collection:', err)
    }
  }

  async function removePlant(collId: number, plantId: number) {
    try {
      await api.removePlantFromCollection(collId, plantId)
      retry()
    } catch (err) {
      console.error('Failed to remove plant:', err)
    }
  }

  // ── Render: Collection Detail ──────────────────────────
  function renderDetail() {
    return (
      <div className="animate-fade-in">
        <Button.Ghost route="/collections" className="mb-4 inline-flex items-center gap-1">
          {'←'} All Collections
        </Button.Ghost>

        <ResourceBoundary
          resource={resource}
          loading={<Skeleton.Detail />}
          missing={
            <EmptyState
              icon={'☘'}
              headline="Collection not found"
              action={
                <Button.Ghost route="/collections">All Collections</Button.Ghost>
              }
            >
              No collection lives at this address.
            </EmptyState>
          }
          onRetry={retry}
        >
          {(collection) => renderCollectionRecord(collection)}
        </ResourceBoundary>
      </div>
    )
  }

  function renderCollectionRecord(collection: CollectionDetailType) {
    const colorStyle = getColorStyle(collection.color)
    return (
      <>
        <GlassPanelHeader
          className="mb-6"
          gradient={`linear-gradient(135deg, ${colorStyle.bg} 0%, rgba(24, 23, 33, 0.65) 100%)`}
          icon={collection.icon || '☘'}
          title={collection.name}
          titleColor={colorStyle.text}
          metadata={
            <Type.Caption as="span">
              {collection.plants.length}{' '}
              {collection.plants.length === 1 ? 'plant' : 'plants'}
            </Type.Caption>
          }
          actions={
            <div className="flex items-center gap-2">
              <Button.Ghost route={`/collections/${collection.id}/edit`} className="text-xs">
                Edit
              </Button.Ghost>
              {showDeleteConfirm === collection.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-earth-400">Delete?</span>
                  <button
                    onClick={() => deleteCollection(collection.id)}
                    className="px-3 py-1.5 text-xs rounded-lg transition-colors bg-red-500/10 border border-red-500/20 text-red-400 hover:text-red-300"
                  >
                    Yes
                  </button>
                  <Button.Ghost onClick={() => setShowDeleteConfirm(null)} className="text-xs">
                    No
                  </Button.Ghost>
                </div>
              ) : (
                <Button.Ghost
                  onClick={() => setShowDeleteConfirm(collection.id)}
                  className="text-xs text-earth-500 hover:text-red-400"
                >
                  Delete
                </Button.Ghost>
              )}
            </div>
          }
          description={collection.description || undefined}
        />

        {/* Plants in collection */}
        {collection.plants.length === 0 ? (
          <EmptyState
            icon={'☘'}
            headline="This collection is empty"
            action={
              <Button.Primary route="/plants">Browse Plants</Button.Primary>
            }
          >
            Browse plants and add them to this collection from their detail page
          </EmptyState>
        ) : (
          <DetailLinkList>
            {collection.plants.map((plant) => (
              <DetailLinkList.Item
                key={plant.id}
                to={`/plants/${plant.id}`}
                primary={plant.common_name}
                secondary={<Type.Branded.Latin>{plant.latin_name}</Type.Branded.Latin>}
                trailing={
                  <Badge variant={plant.category as BadgeVariant}>{plant.category}</Badge>
                }
                action={
                  <button
                    onClick={() => removePlant(collection.id, plant.id)}
                    className="p-1.5 text-earth-600 hover:text-red-400 text-xs transition-colors"
                    aria-label={`Remove ${plant.common_name} from collection`}
                  >
                    <span aria-hidden="true">{'✕'}</span>
                  </button>
                }
              />
            ))}
          </DetailLinkList>
        )}
      </>
    )
  }

  // ── Render: New/Edit Form ──────────────────────────
  function renderForm() {
    const isEdit = collectionMode === 'edit'
    const cancel = () => {
      resetForm()
      if (isEdit && id !== null) {
        navigate(`/collections/${id}`)
      } else {
        navigate('/collections')
      }
    }
    return (
      <div className="animate-fade-in max-w-2xl">
        <Button.Ghost
          onClick={cancel}
          className="mb-4 inline-flex items-center gap-1"
        >
          {'←'} Back
        </Button.Ghost>

        <div className="mb-6">
          <Text.PageTitle as="h2">
            {isEdit ? 'Edit Collection' : 'New Collection'}
          </Text.PageTitle>
          <p className="text-earth-500 text-xs mt-1">
            {isEdit ? 'Update your collection details' : 'Group plants that share a purpose, season, or meaning to you'}
          </p>
        </div>

        <div className="space-y-5">
          {/* Name */}
          <div>
            <label className="text-[11px] text-earth-500 uppercase tracking-[0.12em] font-medium mb-1.5 block">Name</label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Sleep Support, Kitchen Herbs, Spring Garden..."
              className="input-field text-base font-display"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] text-earth-500 uppercase tracking-[0.12em] font-medium mb-1.5 block">Description</label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="What unites these plants for you?"
              className="input-field resize-none"
              style={{ minHeight: '100px' }}
            />
          </div>

          {/* Icon */}
          <div>
            <label className="text-[11px] text-earth-500 uppercase tracking-[0.12em] font-medium mb-2 block">Icon</label>
            <div className="flex gap-2 flex-wrap">
              {ICON_OPTIONS.map((icon) => (
                <button
                  key={icon}
                  onClick={() => setFormIcon(icon)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all duration-150 ${
                    formIcon === icon ? 'ring-1 ring-botanical-500/30' : ''
                  }`}
                  style={{
                    background: formIcon === icon ? 'rgba(74, 222, 128, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                    border: formIcon === icon ? '1px solid rgba(74, 222, 128, 0.2)' : '1px solid rgba(255, 255, 255, 0.04)'
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="text-[11px] text-earth-500 uppercase tracking-[0.12em] font-medium mb-2 block">Theme</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setFormColor(c.value)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-150 ${c.text} ${
                    formColor === c.value ? 'ring-1' : 'opacity-60 hover:opacity-80'
                  }`}
                  style={{
                    background: c.bg,
                    border: `1px solid ${c.border}`
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="card p-4" style={{ background: 'rgba(24, 23, 33, 0.5)' }}>
            <label className="text-[10px] text-earth-600 uppercase tracking-[0.12em] font-medium mb-2 block">Preview</label>
            <div className="flex items-center gap-3">
              <span className="text-xl opacity-60">{formIcon}</span>
              <div>
                <span className={`text-sm font-display font-semibold ${getColorStyle(formColor).text}`}>
                  {formName || 'Collection Name'}
                </span>
                {formDescription && (
                  <p className="text-earth-500 text-xs mt-0.5">{formDescription}</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button.Primary
              onClick={saveCollection}
              disabled={!formName.trim() || saving}
            >
              {saving ? 'Saving...' : isEdit ? 'Update Collection' : 'Create Collection'}
            </Button.Primary>
            <Button.Ghost onClick={cancel}>
              Cancel
            </Button.Ghost>
          </div>
        </div>
      </div>
    )
  }

  // ── Main Render ──────────────────────────────────────
  return (
    <PageLayout width="5xl" className="animate-fade-in">
      {collectionMode === 'view' && renderDetail()}
      {(collectionMode === 'new' || collectionMode === 'edit') && renderForm()}
    </PageLayout>
  )
}
