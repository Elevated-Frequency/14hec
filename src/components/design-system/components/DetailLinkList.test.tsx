// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DetailLinkList from './DetailLinkList'

function renderList(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe('DetailLinkList — related-entity links on detail pages', () => {
  it('renders a semantic list of links', () => {
    renderList(
      <DetailLinkList>
        <DetailLinkList.Item to="/plants/1" primary="Yarrow" />
        <DetailLinkList.Item to="/plants/2" primary="Chamomile" />
      </DetailLinkList>,
    )
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('link', { name: /Yarrow/ })).toHaveAttribute('href', '/plants/1')
  })

  it('renders secondary text under the primary label', () => {
    renderList(
      <DetailLinkList>
        <DetailLinkList.Item to="/plants/1" primary="Yarrow" secondary="Achillea millefolium" />
      </DetailLinkList>,
    )
    expect(screen.getByText('Achillea millefolium')).toBeInTheDocument()
  })

  it('renders trailing content (badges) inside the link', () => {
    renderList(
      <DetailLinkList>
        <DetailLinkList.Item to="/plants/1" primary="Yarrow" trailing={<span>clinical</span>} />
      </DetailLinkList>,
    )
    expect(screen.getByRole('link', { name: /clinical/ })).toBeInTheDocument()
  })

  it('renders an action control as a sibling of the link, never nested inside it', () => {
    renderList(
      <DetailLinkList>
        <DetailLinkList.Item
          to="/plants/1"
          primary="Yarrow"
          action={<button>Remove from collection</button>}
        />
      </DetailLinkList>,
    )
    const link = screen.getByRole('link', { name: /Yarrow/ })
    const action = screen.getByRole('button', { name: 'Remove from collection' })
    expect(link).not.toContainElement(action)
    expect(link.getAttribute('aria-label')).toBeNull()
  })

  it('lays out as a responsive two-column grid when columns={2}', () => {
    renderList(
      <DetailLinkList columns={2}>
        <DetailLinkList.Item to="/plants/1" primary="Yarrow" />
      </DetailLinkList>,
    )
    expect(screen.getByRole('list').className).toContain('md:grid-cols-2')
  })

  it('renders arbitrary children content when slots are not enough', () => {
    renderList(
      <DetailLinkList>
        <DetailLinkList.Item to="/plants/1" primary="Yarrow">
          <p>Extra correspondence rows.</p>
        </DetailLinkList.Item>
      </DetailLinkList>,
    )
    expect(screen.getByText('Extra correspondence rows.')).toBeInTheDocument()
  })
})
