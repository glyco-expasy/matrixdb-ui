import {useEffect, useState, useRef} from "react";
import cytoscape from "cytoscape";
import {
    Card,
    CardContent,
    Typography,
    TextField,
    IconButton,Tooltip, Chip, Box, Paper,
} from "@mui/material";
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

import React from "react";
import NewFilterComponent from "./filter/FilterComponent";
import {RootState} from "../../stateManagement/store";
import {connect, ConnectedProps} from "react-redux";
import FilterManager from "./filter/FilterManager";
import cytoscapeLogo from "../../assets/images/cytoscape.png";
import {faFileDownload} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {CSVLink} from "react-csv";
import {interactionTypeLabel} from "../../commons/constants";

function PartnerOverview(props: any) {

    const {partner} = props;

    if (partner) {
        return (
            <Card style={{ flex: 0.35, backgroundColor: 'white', margin: '10px' }}>
                <CardContent style={{ flex: 0.35, backgroundColor: 'white', padding: '20px' }}>
                    <Typography variant="body2" gutterBottom>
                        <a href={"/biomolecule/" + partner.biomoleculeId} style={{ wordBreak: 'break-all' }}>
                            {partner.name || (partner.names && partner.names.name) || partner.biomoleculeId}
                        </a>
                    </Typography>
                    <Typography color="textSecondary">
                        {partner.type}
                    </Typography>
                    {partner.ecm &&
                        <div style={{
                            width: '140px'
                        }}>
                            <Chip
                                sx={{
                                    borderColor: 'darkblue',
                                    color: 'darkblue'
                                }}
                                size="small"
                                label="MatrixDB ECM"
                                variant="outlined"
                            />
                        </div>
                    }
                </CardContent>
            </Card>
        );
    } else {
        return <></>
    }
}

function AssociationOverview(props: any) {

    const [association, setAssociation] = useState<any>(null);

    useEffect(() => {
        setAssociation(props.interaction);
    }, [props.interaction])

    if (association) {
        return (
            <Card style={{ flex: 0.35, backgroundColor: 'white', margin: '10px' }}>
                <CardContent style={{ flex: 0.35, backgroundColor: 'white', padding: '20px' }}>
                    <Typography variant="body2" gutterBottom>
                        <a href={"/association/" + association.id} style={{ wordBreak: 'break-all' }}>
                            {association.id}
                        </a>
                    </Typography>
                    {
                        association.score && association.score!== 0 && <Typography variant="body2">
                            <strong>Score: {association.score} </strong>
                        </Typography>
                    }
                    {
                        association.type && association.type === 2 && <Typography variant="body2" color="#946011">
                            <strong>Predicted</strong>
                        </Typography>
                    }
                    {
                        association.type && association.type === 3 && <Typography variant="body2" color="#946011">
                            <strong>Experimental and predicted</strong>
                        </Typography>
                    }
                </CardContent>
            </Card>
        );
    } else {
        return <></>
    }
}

// An interaction that is both experimental and predicted (type 3) is drawn as two edges on top of each other, one of each kind
// (dashed in black and in red, see the styles below).
function edgeElements(association: any, source: any, target: any) {
    const edge = (type: string, double: boolean) => ({
        data: {source, target, label: association.id, type, double}
    });
    if (association.type === 3) {
        return [edge('experimental', true), edge('predicted', true)];
    }
    return [edge(association.type === 2 ? 'predicted' : 'experimental', false)];
}

// "Q14031-2" is an isoform of "Q14031": same accession before the dash
function isIsoformOf(accession: string | undefined, selected: string | undefined) {
    if (!accession || !selected || accession === selected) return false;
    return accession.includes('-') && accession.split('-')[0] === selected.split('-')[0];
}

function Legend(){
    return(
        <Card style={{ flex: 0.35, backgroundColor: 'white', margin: '10px' }}>
            <CardContent style={{ flex: 0.35, backgroundColor: 'white', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#f89406', marginRight: '10px' }}></div>
                    <span>Protein</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: '#018FD5', marginRight: '10px' }}></div>
                    <span>GAG</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: '#6a09c5', marginRight: '10px' }}></div>
                    <span>Multimer</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: '#f5e214', marginRight: '10px' }}></div>
                    <span>PFRAG</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: 'black', marginRight: '10px' }}></div>
                    <span>Cation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: 'lightpink', marginRight: '10px' }}></div>
                    <span>Lipid</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: '#d3b486', marginRight: '10px' }}></div>
                    <span>SPEP</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%',backgroundColor: 'lightgray', marginRight: '10px' }}></div>
                    <span>Other</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'green', marginRight: '10px' }}></div>
                    <span>Selected biomolecule</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#9bd89b', border: '2px solid green', marginRight: '10px' }}></div>
                    <span>Isoform of the selected biomolecule</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <hr style={{ width: '20px', border: '2px solid black', marginRight: '10px' }} />
                    <span>Experimentally Supported</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <hr style={{ width: '20px', border: '2px solid red', marginRight: '10px' }} />
                    <span>Predicted Interactions</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{
                        width: '20px', height: '2px', marginRight: '10px',
                        background: 'repeating-linear-gradient(90deg, black 0 4px, red 4px 8px)'
                    }}></div>
                    <span>Experimental and predicted</span>
                </div>
            </CardContent>
        </Card>
    )
}

function CytoscapeComponent(props: any) {

    const { biomoleculeId, participants, associations, context, originalNetwork } = props;
    const [selectedPartner, setSelectedPartner] = useState(null);
    const [selectedInteraction, setSelectedInteraction] = useState(null);
    const [associationsToDownload, setAssociationsToDownload] = useState<any[]|[]>([]);
    const cyRef = useRef(null);

    const [quickSearchText, setQuickSearchText] = useState<string | null>(null);
    const [searchDone, setSearchDone] = useState<boolean>(false);

    const [filteredParticipants, setFilteredParticipnats] = useState<number>(0);
    const [filteredAssociations, setFilteredAssociations] = useState<number>(0);

    useEffect(() => {
        if(context && associations) {
            let associationsToDownlaod: any[] = [];
            associations.forEach((assocation: any) => {
                let particpantId = null;
                let p1 = assocation.participants[0];
                if(p1 !== 1) {
                    particpantId = p1;
                }
                if(assocation.participants.length > 1) {
                    let p2 = assocation.participants[1];
                    if(p2 !== 1) {
                        particpantId = p2;
                    }
                }
                associationsToDownlaod.push({
                    participant: context.interactors.interactor_mapping[particpantId],
                    id: assocation.id,
                    score: assocation.score,
                    type: interactionTypeLabel(assocation.type)
                });
                setAssociationsToDownload(associationsToDownlaod);
            });
        }
    }, []);

    const circularLayout = {
        name: 'circle',
        radius: 150,
        fit: true,
        transform: (node: any, position: any) => {
            position.y -= 350;
            position.x -= 350;
            return position;
        },
    }

    const coseLayout = {
        name: 'cose',
        idealEdgeLength: ( edge: any ) =>  {return 32},
        nodeOverlap: 20,
        fit: true,
        padding: 30,
        randomize: false,
        componentSpacing: 100,
        nodeRepulsion: ( node: any ) => { return 2048; },
        edgeElasticity: ( edge: any ) => { return 32; },
        nestingFactor: 5,
        gravity: 80,
        numIter: 1000,
        initialTemp: 200,
        coolingFactor: 0.95,
        minTemp: 1.0
    }

    const cy = useRef(cytoscape());
    const layoutRef = useRef<any>(null);

    const generateDownloadLink = () => {
        if(cy.current) {
            const base64URI = cy.current.png();
            const link = document.createElement('a');
            link.href = base64URI;
            link.download = `${biomoleculeId}-interactions-cytoscape-graph.png`;
            link.click();
        }
    };

    const generateCytoscapeLink = () => {
        if(cy.current) {
            const jsonGraph = JSON.stringify(cy.current.json());
            const base64URI = `data:application/json;base64,${btoa(jsonGraph)}`;
            const link = document.createElement('a');
            link.href = base64URI;
            link.download = `${biomoleculeId}-interactions-cytoscape.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const onSeachText = (event: any) => {
        let searchText = event.target.value;
        setQuickSearchText(searchText);
    }

    const onQuickSearch = (event: any) => {
        if (event.key === 'Enter') {
            setSearchDone(true);
            drawGraph();
        }
    }

    const getQuickSearchAssociations = () => {
        if(searchDone && quickSearchText) {
            let filteredParticipants = participants.filter((participant: any) => {
                if(participant.name) {
                    return participant.name.toLowerCase().includes(quickSearchText.toLowerCase());
                }
                return false;

            });
            let filterParticipantIds = filteredParticipants.map((filterParticipant: any) => filterParticipant.id);
            let filteredAssociations = associations.filter((association: any) => {
                let participants = association.participants;
                return (filterParticipantIds.includes(participants[0]) || filterParticipantIds.includes(participants[1]));
            });
            return filteredAssociations;
        }
        return null;
    }

    const drawGraph = () => {
        if (cyRef.current && associations.length > 0) {
            //let elements = [];
            /*elements.push({
                data: {
                    id: centerBiomoleculeId,
                    label: centerBiomoleculeId,
                    type: 'center'
                },
                position: {
                    x: 0,
                    y: 0
                }
            });*/

            /*associations.forEach((association: any) => {
                let partnerId = association.participants.filter((participantId: string) => participantId !== centerBiomoleculeId)[0];
                //TODO: self interactions to be handled
                if (partnerId && partnerId !== centerBiomoleculeId) {
                    elements.push({
                        data: {
                            id: partnerId,
                            label: partnerId,
                            type: 'interactor'
                        },
                        position: {
                            x: radius * Math.cos(i * 2 * (Math.PI / partners.size)),
                            y: radius * Math.sin(i * 2 * (Math.PI / partners.size))
                        }
                    });
                    elements.push({
                        data: {
                            source: centerBiomoleculeId,
                            target: partnerId,
                            label: association["id"]
                        }
                    });
                    i++;
                } else {
                    console.log(association.id)
                    console.log(association.participants)
                    console.log(partnerId);
                }

            });*/

            let elements: Array<any> = [];
            /*participants.forEach((participant: any) => {
                elements.push({
                    data: {
                        id: participant.id,
                        label: participant.id
                    }
                });
            });*/

            let filteredParticipants = new Set<string>();

            let quickSearchAssociations = getQuickSearchAssociations();
            if (quickSearchAssociations) {
                quickSearchAssociations.forEach((association: any) => {
                    association.participants.forEach((participant: string) => {
                        filteredParticipants.add(participant);
                    });
                });
            } else {
                associations.forEach((association: any) => {
                    association.participants.forEach((participant: string) => {
                        filteredParticipants.add(participant);
                    });
                });
            }

            let participantsToDraw: any[] = [];
            participants.forEach((participant: any) => {
                if (filteredParticipants.has(participant.id)) {
                    let participantId = context.interactors.interactor_mapping[participant.id];
                    participantsToDraw.push({
                        data: {
                            id: participant.id,
                            mdbId: participantId,
                            label: participant.name,
                            type: participant.type,
                            isoform: isIsoformOf(participantId, biomoleculeId)
                        }
                    });
                }
            });
            setFilteredParticipnats(participantsToDraw.length);

            let associationsToDraw: any[] = [];
            if (quickSearchAssociations) {
                quickSearchAssociations.forEach((association: any) => {
                    // Check for self interactions
                    let firstParticipant = association.participants[0];
                    let secondParticipant;
                    if (association.participants.length === 1) {
                        secondParticipant = association.participants[0];
                    } else {
                        secondParticipant = association.participants[1];
                    }
                    associationsToDraw.push(...edgeElements(association, firstParticipant, secondParticipant));
                });
            } else {
                associations.forEach((association: any) => {
                    // Check for self interactions
                    let firstParticipant = association.participants[0];
                    let secondParticipant;
                    if (association.participants.length === 1) {
                        secondParticipant = association.participants[0];
                    } else {
                        secondParticipant = association.participants[1];
                    }

                    if(firstParticipant === biomoleculeId) {
                        if('-' in firstParticipant) {
                            firstParticipant = firstParticipant.split('-')[0];
                        }
                    }

                    if(secondParticipant === biomoleculeId) {
                        if('-' in secondParticipant) {
                            secondParticipant = secondParticipant.split('-')[0];
                        }
                    }

                    associationsToDraw.push(...edgeElements(association, firstParticipant, secondParticipant));
                });
            }
            setFilteredAssociations(quickSearchAssociations ? quickSearchAssociations.length : associations.length);

            elements.push(...participantsToDraw);
            elements.push(...associationsToDraw);

            let layout;
            if (filteredParticipants.size < 20) {
                layout = circularLayout;
            } else {
                layout = coseLayout;
            }
            console.log("cytoscape initializting")
            // Every graph gets its own host element. Cytoscape destroys any existing graph on a container as soon as a new one is
            // created on it, which killed the previous graph before its (stopped) layout had taken its last animation frame:
            // that frame then refreshed a graph with no renderer ("can't access property notify, renderer is null").
            const host = document.createElement('div');
            host.style.width = '100%';
            host.style.height = '100%';
            (cyRef.current as unknown as HTMLElement).replaceChildren(host);
            cy.current = cytoscape({
                container: host,
                elements: elements,
                style: [
                    {
                        selector: 'node[id="' + biomoleculeId + '"]',
                        style: {
                            label: 'data(label)',
                            width: "20px",
                            height: "20px",
                            'background-color': "green !important",
                            'text-valign': 'center',
                            'text-halign': 'center',
                            'font-size': '10px',
                            'font-family': 'Arial',
                            'text-outline-color': '#000',
                        }
                    },
                    {
                        selector: 'node[type="interactor"]',
                        style: {
                            width: "10px",
                            height: "10px",
                            'background-color': "green",
                        },
                    },
                    {
                        selector: 'node[type="protein"]',
                        style: {
                            'background-color': "#f89406",
                        },
                    },
                    {
                        selector: 'node[type="gag"]',
                        style: {
                            'background-color': "#018FD5",
                        },
                    },
                    {
                        selector: 'node[type="multimer"]',
                        style: {
                            'background-color': "#6a09c5",
                        },
                    },
                    {
                        selector: 'node[type="pfrag"]',
                        style: {
                            'background-color': "#f5e214",
                        },
                    },
                    {
                        selector: 'edge',
                        style: {
                            width: "1px",
                            'line-color': '#313030'
                        },
                    },
                    {
                        selector: 'edge[type="predicted"]',
                        style: {
                            width: "1px",
                            'line-color': 'red'
                        },
                    },
                    {
                        // experimental + predicted: two dashed edges on top of each other, the red dashes in the gaps of the
                        // black ones, so the line reads as alternating black and red
                        selector: 'edge[?double]',
                        style: {
                            'curve-style': 'straight',
                            'line-style': 'dashed',
                            'line-dash-pattern': [6, 6],
                            width: "2px"
                        },
                    },
                    {
                        selector: 'edge[?double][type="predicted"]',
                        style: {
                            'line-dash-offset': 6
                        },
                    },
                    {
                        // isoform of the selected biomolecule
                        selector: 'node[?isoform]',
                        style: {
                            'background-color': '#9bd89b !important',
                            'border-width': 2,
                            'border-color': 'green',
                        },
                    },
                ],
                userZoomingEnabled: true,
            });
            // The layout used to be part of the config above. It is run here so that it can be stopped when the graph is replaced
            // or the view is closed: a layout still animating after its graph was destroyed raised "renderer is null".
            layoutRef.current = cy.current.layout(layout);
            layoutRef.current.run();
            console.log("cytoscape done")
            // Calculate node size based on degree
            const nodes = cy.current.nodes();
            let maxDegree = 0;

            console.log("Starting to calculate")
            nodes.forEach((node: any) => {
                const degree = node.degree(true);
                if (degree > maxDegree) {
                    maxDegree = degree;
                }
            });
            console.log("Calculate the max degree " + maxDegree);

            nodes.forEach((node: any) => {
                const degree = node.degree(true);
                const nodeSize = 20 + (20 * (degree / maxDegree));

                node.style('width', nodeSize).style('height', nodeSize);
            });
            console.log("Calculated the node size")

            //cy.current.zoom(1);

            cy.current.on('mouseover', 'node', function (event: any) {
                const node = event.target;
                let nodeId = parseInt(node.id());
                let selectedPartner = participants.filter((p: any) => p.id === nodeId)[0];
                let newSelectedPartner = JSON.parse(JSON.stringify(selectedPartner))
                if (selectedPartner) {
                    newSelectedPartner.biomoleculeId = context.interactors.interactor_mapping[nodeId];
                    setSelectedPartner(newSelectedPartner);
                    setSelectedInteraction(null);
                }
            });

            cy.current.on('mouseover', 'edge', function (event: any) {
                let edge = event.target;
                let associationId = edge.data().label;
                let selectedInteraction = associations.find((association: any) => association.id === associationId);
                setSelectedInteraction(selectedInteraction);
                setSelectedPartner(null);
            });

            cy.current.on('zoom', function() {
                var currentZoom = cy.current.zoom();

                // Set the zoom level threshold for showing labels
                var zoomThreshold = 3;

                if (currentZoom >= zoomThreshold) {
                    // Show node labels when zoom level is above the threshold
                    cy.current.nodes().forEach(function(node: any) {
                        node.style('label', node.data('label'))
                        node.style('text-valign', 'center')
                        node.style('text-halign', 'center')
                        node.style('font-size', '4')
                    });
                } else {
                    if(Object.keys(context.interactors.interactor_mapping).length <= 30) {
                        cy.current.nodes().forEach(function(node: any) {
                            node.style('label', node.data('label'))
                            node.style('text-valign', 'center')
                            node.style('text-halign', 'center')
                            node.style('font-size', '4')
                        });
                    } else {
                        cy.current.nodes().forEach(function(node: any) {
                            node.style('label', '');
                        });
                    }
                }
            });

            // Show labels for small networks
            if(Object.keys(context.interactors.interactor_mapping).length <= 30) {
                cy.current.nodes().forEach(function(node: any) {
                    node.style('label', node.data('label'))
                    node.style('text-valign', 'center')
                    node.style('text-halign', 'center')
                    node.style('font-size', '4')
                });
            }
        }
    }

    useEffect(() => {
        drawGraph();
        return () => {
            const layout = layoutRef.current;
            const instance = cy.current;
            layoutRef.current = null;
            if (layout) {
                layout.stop();
            }
            if (instance && typeof instance.destroyed === 'function') {
                // stop() does not cancel the layout's already scheduled animation frame: that frame runs once more and refreshes the
                // graph a last time, which raised "renderer is null" when the graph was already destroyed. So the graph is destroyed
                // just after that frame, and it is this instance (the effect may already have created its replacement).
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    if (!instance.destroyed()) {
                        instance.destroy();
                    }
                }));
            }
        };
    }, [participants, associations]);

    return (
        <>
            {cyRef &&
                <Box display="flex">
                    <Box
                        flex={0.65}
                        bgcolor="lightgray"
                        display="flex"
                        flexDirection="column"
                        position="relative"
                    >
                        <Box width="220px" p={1}>
                            {selectedPartner && <PartnerOverview partner={selectedPartner} />}
                            {selectedInteraction && <AssociationOverview interaction={selectedInteraction} />}
                        </Box>
                        <Box mt="auto" p={1}>
                            <Legend />
                        </Box>
                    </Box>
                    <Box display="flex" flexDirection="column">
                        <Tooltip title="Download an image" arrow>
                            <IconButton size="small" style={{ color: 'green' }} onClick={generateDownloadLink} aria-label="download">
                                <PhotoCameraIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Export to cytoscape" arrow>
                            <IconButton size="small" style={{ color: 'green' }} onClick={generateCytoscapeLink} aria-label="download">
                                <img src={cytoscapeLogo} style={{ width: '25px', height: 'auto' }} />
                            </IconButton>
                        </Tooltip>
                        {
                            associations &&
                            <div style={{
                                paddingLeft: '8px',
                                paddingTop: '5px'
                            }}>
                                <CSVLink
                                    data={associationsToDownload}
                                    headers={['id','participant', 'score', 'type']}
                                    filename={`interactions.csv`}
                                >
                                    <FontAwesomeIcon
                                        icon={faFileDownload}
                                        style={{
                                            marginRight: '10px',
                                            fontSize: '1.5em'
                                        }}
                                        color={'darkgreen'}
                                    />
                                </CSVLink>
                            </div>
                        }
                    </Box>
                    <Box flex={3} position="relative">
                        <Box
                            ref={cyRef}
                            sx={{ width: '100%', height: '800px', position: 'relative' }}
                        />
                            <Paper
                                elevation={3}
                                sx={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    backgroundColor: '#fff',
                                }}
                            >
                                <TextField
                                    id="outlined-textarea"
                                    label="Quick Search"
                                    placeholder="Search for participant(s)"
                                    onChange={onSeachText}
                                    onKeyDown={onQuickSearch}
                                    size="small"
                                />
                            </Paper>
                            {
                                (
                                    !quickSearchText && (originalNetwork.participants !== participants.length ||
                                    originalNetwork.associations !== associations.length
                                )) &&
                                <Paper
                                    elevation={3}
                                    sx={{
                                        position: 'absolute',
                                        bottom: '10px',
                                        right: '10px',
                                        width: '170px',
                                        height: '100px',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        backgroundColor: '#fff',
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}>
                                        <div style={{
                                            display: 'flex'
                                        }}>
                                            <Typography variant="body2">
                                                Participants: {filteredParticipants} / {originalNetwork.participants}
                                            </Typography>
                                        </div>
                                        <div style={{
                                            display: 'flex'
                                        }}>
                                            <Typography variant="body2">
                                                Associations: {filteredAssociations} / {originalNetwork.associations}
                                            </Typography>
                                        </div>
                                    </div>
                                </Paper>
                            }
                    </Box>
                </Box>
            }
        </>
    );
}

const mapStateToProps = (state: RootState) => ({
    network: state.network,
    filters: state.filters
});

const connector = connect(mapStateToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type AssociationNetworkProps = PropsFromRedux & {biomoleculeIds: string[] | []}

const AssociationNetworkComponent : React.FC<AssociationNetworkProps> = ({
                                                                             network,
                                                                             filters,
                                                                             biomoleculeIds}) => {

    const filterManager = new FilterManager(network, null);
    const currentNetwork = filterManager.getFilteredNetwork(filters);
    return (
        <div style={{ display: 'flex' }}>
            <div
                style={{
                    flex: 3.65,
                    flexDirection: "column",
                    height: "800px"
                }}
            >
                {
                    currentNetwork.interactors &&
                    <CytoscapeComponent
                        biomoleculeId={biomoleculeIds[0]}
                        participants={currentNetwork.interactors}
                        associations={currentNetwork.interactions}
                        context={network.context}
                        originalNetwork={{
                            participants: network.interactors.length,
                            associations: network.interactions.length,
                        }}
                    />
                }
            </div>

            <div style={{flex: 1.35, backgroundColor: 'lightgray'}}>
                <NewFilterComponent/>
            </div>
        </div>
    );

}

export default connector(AssociationNetworkComponent);