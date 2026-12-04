const speciesMapping : {[key:string]: string} = {
    "Pedobacter heparinus": "984",
    "Danio rerio": "7955",
    "Homo sapiens": "9606",
    "Canis lupus familiaris": "9615",
    "Sus scrofa": "9823",
    "Bos taurus": "9913",
    "Ovis aries": "9940",
    "Gallus gallus": "9031",
    "Mus musculus": "10090",
    "Rattus norvegicus": "10116",
    "Cavia cutleri": "10144",
    "Oryctolagus cuniculus (Rabbit)": "9986",
    "Human immunodeficiency virus 1": "11676",
    "Mammut americanum": "39053",
    "Dictyostelium discoideum": "44689"
}

export default speciesMapping;
// Interaction types as the API sends them (network_manager.get_interactions). The build keeps one document per pair,
// so a pair that IntAct supports and IID also predicts is a single interaction of type 3.
export const INTERACTION_TYPE_LABELS: { [type: number]: string } = {
    1: 'Experimental',
    2: 'Predicted',
    3: 'Experimental and Predicted',
};

export const interactionTypeLabel = (type: number | undefined): string =>
    (type !== undefined && INTERACTION_TYPE_LABELS[type]) || 'Experimental';
