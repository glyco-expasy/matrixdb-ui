import {useLocation} from 'react-router-dom';
import {PageMetadata, usePageMetadata} from './seo';

// Metadata for pages without a data entity. Entity pages (biomolecule, association, experiment, publication)
// set their own once their data has loaded.
const STATIC_PAGES: Record<string, PageMetadata> = {
    '/': {path: '/'},
    '/search': {
        title: 'Search',
        description: 'Search MatrixDB for extracellular matrix biomolecules and their interactions.',
        path: '/search',
        noindex: true
    },
    '/about': {
        title: 'About',
        description: 'About MatrixDB: data sources and release 5.0, CC BY 4.0 licence, and the publications to cite.',
        path: '/about'
    },
    '/naming': {
        title: 'Nomenclature',
        description: 'MatrixDB nomenclature for biomolecules: proteins, multimers, protein fragments, glycosaminoglycans, small molecules, cations, lipids and synthetic peptides.',
        path: '/naming'
    },
    '/help': {
        title: 'Help',
        description: 'How to search MatrixDB, read biomolecule pages and build interaction networks with the Network Explorer.',
        path: '/help'
    },
    '/statistics': {
        title: 'Statistics',
        description: 'MatrixDB content statistics: biomolecules by type and species, and interactions by participant type.',
        path: '/statistics'
    },
    '/networks': {
        title: 'Network Explorer',
        description: 'Build, filter and export extracellular matrix interaction networks as SVG, CSV or Cytoscape JSON.',
        path: '/networks'
    },
    '/download': {
        title: 'Download',
        description: 'Download MatrixDB interaction and biomolecule data, freely available under the CC BY 4.0 licence.',
        path: '/download'
    }
};

function StaticPageMetadata() {
    const {pathname} = useLocation();
    const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    usePageMetadata(STATIC_PAGES[normalised] || null);
    return null;
}

export default StaticPageMetadata;
