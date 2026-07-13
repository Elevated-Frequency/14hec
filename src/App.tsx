import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './components/Dashboard'
import PlantList from './components/plants/PlantList'
import PlantDetail from './components/plants/PlantDetail'
import AilmentList from './components/ailments/AilmentList'
import AilmentDetail from './components/ailments/AilmentDetail'
import AstrologyShell from './components/astrology/AstrologyShell'
import SignList, { SignDetail } from './components/astrology/SignList'
import PlanetList, { PlanetDetail } from './components/astrology/PlanetList'
import NatalInput from './components/astrology/NatalInput'
import PlanetaryTiming from './components/astrology/PlanetaryTiming'
import PlanetaryTimingDetail from './components/astrology/PlanetaryTimingDetail'
import PreparationList from './components/preparations/PreparationList'
import PreparationDetail from './components/preparations/PreparationDetail'
import CrossReference from './components/crossref/CrossReference'
import EntheogenList from './components/plants/EntheogenList'
import EntheogenicPlantDetail from './components/plants/EntheogenicPlantDetail'
import EntheogenicProtocolDetail from './components/plants/EntheogenicProtocolDetail'
import HMBSList from './components/sanctuary/HMBSList'
import HMBSDomainDetail from './components/sanctuary/HMBSDomainDetail'
import SeasonalList from './components/sanctuary/SeasonalList'
import SeasonalDetail from './components/sanctuary/SeasonalDetail'
import DoctrineList from './components/sanctuary/DoctrineList'
import DoctrineDetail from './components/sanctuary/DoctrineDetail'
import BodySystemsList from './components/bodysystems/BodySystemsList'
import BodySystemsDetail from './components/bodysystems/BodySystemsDetail'
import JournalList from './components/journal/JournalList'
import JournalEntryDetail from './components/journal/JournalEntryDetail'
import CollectionsList from './components/collections/CollectionsList'
import CollectionDetail from './components/collections/CollectionDetail'
import WellnessList from './components/wellness/WellnessList'
import WellnessDetail from './components/wellness/WellnessDetail'
import DisclaimerModal from './components/common/DisclaimerModal'
import UpdateBanner from './components/common/UpdateBanner'
import DesignSystem from './components/design-system/DesignSystem'
import ListDetailDemo, { ListDetailDemoDetail } from './components/design-system/layouts/demos/ListDetailDemo'
import CatalogDemo, { CatalogDemoDetail } from './components/design-system/layouts/demos/CatalogDemo'
import CatalogGroupedDemo from './components/design-system/layouts/demos/CatalogGroupedDemo'
import TableDemo, { TableDemoDetail } from './components/design-system/layouts/demos/TableDemo'
import PlanetsSpike from './components/spike/PlanetsSpike'

export default function App() {
  const [showDisclaimer, setShowDisclaimer] = useState(false)

  useEffect(() => {
    const accepted = localStorage.getItem('14hec-disclaimer-accepted')
    if (!accepted) {
      setShowDisclaimer(true)
    }
  }, [])

  const acceptDisclaimer = () => {
    localStorage.setItem('14hec-disclaimer-accepted', 'true')
    setShowDisclaimer(false)
  }

  return (
    <>
      <UpdateBanner />
      {showDisclaimer && <DisclaimerModal onAccept={acceptDisclaimer} />}
      <Routes>
        {/* One nested group per feature. Views own their page chrome —
            a list renders its canonical layout, a detail renders
            PageLayout — so route position carries no styling. */}
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/plants">
            <Route index element={<PlantList />} />
            <Route path=":id" element={<PlantDetail />} />
          </Route>

          <Route path="/ailments">
            <Route index element={<AilmentList />} />
            <Route path=":id" element={<AilmentDetail />} />
          </Route>

          <Route path="/body-systems">
            <Route index element={<BodySystemsList />} />
            <Route path=":id" element={<BodySystemsDetail />} />
          </Route>

          <Route path="/preparations">
            <Route index element={<PreparationList />} />
            <Route path=":id" element={<PreparationDetail />} />
          </Route>

          <Route path="/wellness">
            <Route index element={<WellnessList />} />
            <Route path=":id" element={<WellnessDetail />} />
          </Route>

          <Route path="/hmbs">
            <Route index element={<HMBSList />} />
            <Route path=":domain" element={<HMBSDomainDetail />} />
          </Route>

          <Route path="/seasonal">
            <Route index element={<SeasonalList />} />
            <Route path=":season" element={<SeasonalDetail />} />
          </Route>

          <Route path="/journal">
            <Route index element={<JournalList />} />
            <Route path="new" element={<JournalEntryDetail />} />
            <Route path=":id" element={<JournalEntryDetail />} />
          </Route>

          <Route path="/collections">
            <Route index element={<CollectionsList />} />
            <Route path="new" element={<CollectionDetail />} />
            <Route path=":id" element={<CollectionDetail />} />
            <Route path=":id/edit" element={<CollectionDetail />} />
          </Route>

          <Route path="/doctrine" element={<DoctrineList />}>
            <Route path=":plantId" element={<DoctrineDetail />} />
          </Route>

          <Route path="/entheogens" element={<EntheogenList />}>
            <Route path="plants/:id" element={<EntheogenicPlantDetail />} />
            <Route path="protocols/:slug" element={<EntheogenicProtocolDetail />} />
          </Route>

          <Route path="/astrology">
            <Route element={<AstrologyShell />}>
              <Route index element={<Navigate to="/astrology/signs" replace />} />
              <Route path="signs" element={<SignList />}>
                <Route path=":slug" element={<SignDetail />} />
              </Route>
              <Route path="planets" element={<PlanetList />}>
                <Route path=":slug" element={<PlanetDetail />} />
              </Route>
            </Route>
            <Route path="natal-chart" element={<NatalInput />} />
            <Route path="planetary-timing">
              <Route index element={<PlanetaryTiming />} />
              <Route path=":planet" element={<PlanetaryTimingDetail />} />
            </Route>
          </Route>

          <Route path="/crossref" element={<CrossReference />} />

          <Route path="/design-system">
            <Route index element={<DesignSystem />} />
            <Route path="layouts/list-detail" element={<ListDetailDemo />}>
              <Route path=":id" element={<ListDetailDemoDetail />} />
            </Route>
            <Route path="layouts/catalog">
              <Route index element={<CatalogDemo />} />
              <Route path=":id" element={<CatalogDemoDetail />} />
            </Route>
            <Route path="layouts/catalog-grouped" element={<CatalogGroupedDemo />} />
            <Route path="layouts/table">
              <Route index element={<TableDemo />} />
              <Route path=":id" element={<TableDemoDetail />} />
            </Route>
          </Route>

          <Route path="/spike/planets">
            <Route index element={<PlanetsSpike />} />
            <Route path=":planetName" element={<PlanetsSpike />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
