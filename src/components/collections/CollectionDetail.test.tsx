// @vitest-environment jsdom
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithRouter } from '@/test/render'
import { api } from '@/data/api'
import CollectionDetail from './CollectionDetail'

function renderDetail(id: number) {
  return renderWithRouter(
    <Routes>
      <Route path="/collections" element={<h1>Collections List Stub</h1>} />
      <Route path="/collections/:id" element={<CollectionDetail />} />
      <Route path="/collections/:id/edit" element={<CollectionDetail />} />
      <Route path="/plants" element={<h1>Plant List Stub</h1>} />
    </Routes>,
    { initialEntries: [`/collections/${id}`] },
  )
}

async function seedCollection() {
  const { id } = await api.createCollection({
    name: 'Dream Allies',
    description: 'Plants for the night side',
    icon: '☽',
    color: 'celestial',
  })
  return id
}

describe('CollectionDetail — detail mode', () => {
  it('renders the collection name, description, and plant count', async () => {
    const id = await seedCollection()
    renderDetail(id)

    expect(await screen.findByText('Dream Allies')).toBeInTheDocument()
    expect(screen.getByText('Plants for the night side')).toBeInTheDocument()
    expect(screen.getByText(/0 plants/)).toBeInTheDocument()
  })

  it('shows the empty state with a path to the plant catalog', async () => {
    const id = await seedCollection()
    renderDetail(id)

    expect(
      await screen.findByText('This collection is empty'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /browse plants/i }),
    ).toBeInTheDocument()
  })

  it('lists saved plants as links to their detail pages', async () => {
    const id = await seedCollection()
    await api.addPlantToCollection(id, 1)
    const plant = await api.getPlantById(1)
    if (!plant) throw new Error('Plant 1 missing from seed data')
    renderDetail(id)

    const link = await screen.findByRole('link', {
      name: new RegExp(plant.common_name),
    })
    expect(link).toHaveAttribute('href', '/plants/1')
    expect(screen.getByText(plant.category)).toBeInTheDocument()
  })

  it('removes a plant from the collection', async () => {
    const user = userEvent.setup()
    const id = await seedCollection()
    await api.addPlantToCollection(id, 1)
    const plant = await api.getPlantById(1)
    if (!plant) throw new Error('Plant 1 missing from seed data')
    renderDetail(id)

    await screen.findByRole('link', { name: new RegExp(plant.common_name) })
    await user.click(
      screen.getByRole('button', {
        name: `Remove ${plant.common_name} from collection`,
      }),
    )

    expect(
      await screen.findByText('This collection is empty'),
    ).toBeInTheDocument()
  })

  it('deletes only after confirmation, then returns to the list', async () => {
    const user = userEvent.setup()
    const id = await seedCollection()
    renderDetail(id)

    await screen.findByText('Dream Allies')
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.click(screen.getByRole('button', { name: 'Yes' }))

    expect(
      await screen.findByRole('heading', { name: 'Collections List Stub' }),
    ).toBeInTheDocument()
    expect(await api.getCollectionById(id)).toBeNull()
  })

  it('shows an empty state for a collection that does not exist', async () => {
    renderDetail(999999)

    expect(await screen.findByText('Collection not found')).toBeInTheDocument()
  })
})
