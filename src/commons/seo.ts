import {useEffect} from 'react';

// Public address of MatrixDB: canonical URLs and structured-data identifiers always point here,
// so copies on test or mirror hosts are not indexed as separate sites.
export const SITE_URL = 'https://matrixdb.univ-lyon1.fr';
export const SITE_NAME = 'MatrixDB';
const DEFAULT_DESCRIPTION = 'MatrixDB is a freely available database of interactions involving extracellular matrix proteins and glycosaminoglycans: curated experimental interactions, IMEx data and predicted ECM protein-protein interactions.';
const DATASET_ID = `${SITE_URL}/#dataset`;

export interface PageMetadata {
    // shown before " | MatrixDB"; omit on the home page
    title?: string;
    description?: string;
    // path of the canonical page, e.g. /biomolecule/P02452
    path: string;
    // schema.org / Bioschemas object for the page's main entity
    jsonLd?: object;
    // search results and other pages that should be followed but not listed
    noindex?: boolean;
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.content = content;
}

function setCanonical(url: string) {
    let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!element) {
        element = document.createElement('link');
        element.rel = 'canonical';
        document.head.appendChild(element);
    }
    element.href = url;
}

const shorten = (text: string, max = 160) =>
    text.length <= max ? text : text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';

// Sets the document title, description, canonical link, Open Graph tags and the page's JSON-LD.
// The site-wide DataCatalog and Dataset JSON-LD stays in public/index.html, which crawlers read without JavaScript.
export function usePageMetadata(metadata: PageMetadata | null) {
    const key = metadata ? JSON.stringify(metadata) : '';
    useEffect(() => {
        if (!metadata) return;
        const title = metadata.title ? `${metadata.title} | ${SITE_NAME}` : `${SITE_NAME} – The Extracellular Matrix Interaction Database`;
        const description = shorten(metadata.description || DEFAULT_DESCRIPTION);
        const url = SITE_URL + metadata.path;

        document.title = title;
        setMeta('name', 'description', description);
        setMeta('name', 'robots', metadata.noindex ? 'noindex, follow' : 'index, follow');
        setMeta('property', 'og:title', title);
        setMeta('property', 'og:description', description);
        setMeta('property', 'og:url', url);
        setCanonical(url);

        let script: HTMLScriptElement | null = null;
        if (metadata.jsonLd) {
            script = document.createElement('script');
            script.type = 'application/ld+json';
            script.dataset.page = 'true';
            script.text = JSON.stringify({'@context': 'https://schema.org', ...metadata.jsonLd});
            document.head.appendChild(script);
        }
        return () => {
            script?.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
}

const BIOMOLECULE_TYPE_LABELS: Record<string, string> = {
    protein: 'Protein',
    multimer: 'Multimer',
    pfrag: 'Protein fragment',
    gag: 'Glycosaminoglycan',
    smallmol: 'Small molecule',
    cat: 'Cation',
    lipid: 'Lipid',
    spep: 'Synthetic peptide'
};

const asText = (value: any): string | undefined => {
    if (value === undefined || value === null) return undefined;
    if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(' ');
    if (typeof value === 'object') return asText(value.text ?? value.value);
    return String(value);
};

export function biomoleculeName(biomolecule: any): string {
    const names = biomolecule?.names || {};
    return asText(names.recommended_name) || asText(names.name) || asText(names.common_name) || biomolecule?.id;
}

export function biomoleculeMetadata(biomolecule: any): PageMetadata {
    const id: string = biomolecule.id;
    const name = biomoleculeName(biomolecule);
    const typeLabel = BIOMOLECULE_TYPE_LABELS[biomolecule.type] || 'Biomolecule';
    const entryName = asText(biomolecule.names?.name);
    const functionText = asText(biomolecule.annotations?.function);
    const taxonId = biomolecule.species?.id;
    const isUniProt = biomolecule.type === 'protein' && /^[A-Z0-9]{6,10}(-\d+)?$/.test(id);
    const chebi = asText(biomolecule.xrefs?.chebi);
    const url = `${SITE_URL}/biomolecule/${encodeURIComponent(id)}`;

    const titleParts = [name];
    if (entryName && entryName !== name) titleParts.push(`(${entryName})`);
    const description = functionText
        ? `${typeLabel} ${name}: interactions in MatrixDB. ${functionText}`
        : `${typeLabel} ${name} (${id}): extracellular matrix interactions, annotations and expression in MatrixDB.`;

    const sameAs: string[] = [];
    if (isUniProt) sameAs.push(`https://www.uniprot.org/uniprotkb/${id.split('-')[0]}`);
    if (chebi) sameAs.push(`https://www.ebi.ac.uk/chebi/searchId.do?chebiId=${chebi}`);

    const isProtein = biomolecule.type === 'protein' || biomolecule.type === 'pfrag';
    const jsonLd: any = {
        '@type': isProtein ? 'Protein' : 'MolecularEntity',
        '@id': url,
        'http://purl.org/dc/terms/conformsTo': {
            '@id': isProtein
                ? 'https://bioschemas.org/profiles/Protein/0.11-RELEASE'
                : 'https://bioschemas.org/profiles/MolecularEntity/0.5-RELEASE'
        },
        identifier: id,
        name,
        url,
        description: shorten(description, 500),
        isPartOf: {'@id': DATASET_ID}
    };
    if (entryName && entryName !== name) jsonLd.alternateName = entryName;
    if (sameAs.length) jsonLd.sameAs = sameAs;
    if (taxonId && isProtein) {
        jsonLd.taxonomicRange = {
            '@type': 'Taxon',
            '@id': `https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=${taxonId}`,
            identifier: `NCBITaxon:${taxonId}`
        };
    }

    return {
        title: `${titleParts.join(' ')} – ${typeLabel}`,
        description,
        path: `/biomolecule/${encodeURIComponent(id)}`,
        jsonLd
    };
}

export function associationMetadata(associationId: string, participants: string[]): PageMetadata {
    const pair = participants.length > 1 ? participants.join(' – ') : `${participants[0]} (self-interaction)`;
    return {
        title: `Interaction ${pair}`,
        description: `Interaction between ${participants.join(' and ')} in MatrixDB: supporting experiments, publications and confidence score.`,
        path: `/association/${encodeURIComponent(associationId)}`
    };
}

export function experimentMetadata(experimentId: string, detectionMethod?: string, pmid?: string): PageMetadata {
    return {
        title: `Experiment ${experimentId}`,
        description: `Interaction experiment ${experimentId}${detectionMethod ? ` (${detectionMethod})` : ''}${pmid ? `, PubMed ${pmid}` : ''}, in MatrixDB.`,
        path: `/experiment/${encodeURIComponent(experimentId)}`
    };
}

export function publicationMetadata(publication: any, interactions: number): PageMetadata {
    const pmid: string = publication.id;
    const title = asText(publication.title) || `PubMed ${pmid}`;
    const journal = asText(publication.journal) || asText(publication.source);
    const year = asText(publication.pubdate)?.slice(0, 4);
    const url = `${SITE_URL}/publication/${encodeURIComponent(pmid)}`;
    const jsonLd: any = {
        '@type': 'ScholarlyArticle',
        '@id': url,
        identifier: `PMID:${pmid}`,
        name: title,
        headline: shorten(title, 110),
        url,
        sameAs: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
    };
    if (Array.isArray(publication.authors) && publication.authors.length) {
        jsonLd.author = publication.authors.map((author: string) => ({'@type': 'Person', name: author}));
    }
    if (journal) jsonLd.isPartOf = {'@type': 'Periodical', name: journal};
    if (year && /^\d{4}$/.test(year)) jsonLd.datePublished = year;

    return {
        title: shorten(title, 70),
        description: `${interactions} extracellular matrix interaction${interactions === 1 ? '' : 's'} curated in MatrixDB from: ${title}${journal ? ` (${journal}${year ? ` ${year}` : ''})` : ''}.`,
        path: `/publication/${encodeURIComponent(pmid)}`,
        jsonLd
    };
}
