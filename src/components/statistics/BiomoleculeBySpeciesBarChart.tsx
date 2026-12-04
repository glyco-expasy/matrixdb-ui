import React, {useMemo, useState} from 'react';
import {Box, ToggleButton, ToggleButtonGroup, Tooltip} from '@mui/material';
import HumanIcon from '../../assets/images/species/human_bullet.svg';
import MouseIcon from '../../assets/images/species/mouse_bullet.svg';
import BovinIcon from '../../assets/images/species/bovine_bullet.svg';
import SheepIcon from '../../assets/images/species/sheep_bullet.svg';
import GuinePigIcon from '../../assets/images/species/guineapig_bullet.svg';
import ChickenIcon from '../../assets/images/species/chicken_bullet.svg';
import BacteriumIcon from '../../assets/images/species/flavobacterium_bullet.svg';
import DogIcon from '../../assets/images/species/dog_bullet.svg';
import ZebraIcon from '../../assets/images/species/fish_bullet.svg';
import RatIcon from '../../assets/images/species/rat_bullet.svg';
import PigIcon from '../../assets/images/species/pig_bullet.svg';
import RabbitIcon from '../../assets/images/species/rabbit_bullet.svg';
import HIVIcon from '../../assets/images/species/hiv_bullet.svg';

const SPECIES_ICONS: { [name: string]: string } = {
    'Homo sapiens': HumanIcon,
    'Mus musculus': MouseIcon,
    'Rattus norvegicus': RatIcon,
    'Bos taurus': BovinIcon,
    'Canis lupus familiaris': DogIcon,
    'Sus scrofa': PigIcon,
    'Oryctolagus cuniculus (Rabbit)': RabbitIcon,
    'Ovis aries': SheepIcon,
    'Dictyostelium discoideum': BacteriumIcon,
    'Pedobacter heparinus': BacteriumIcon,
    'Danio rerio': ZebraIcon,
    'Cavia cutleri': GuinePigIcon,
    'Gallus gallus': ChickenIcon,
    'Human immunodeficiency virus 1': HIVIcon,
};

// Same colours the biomolecule types had in the previous circle-packing chart.
const TYPES: { key: string; label: string; color: string }[] = [
    {key: 'Protein', label: 'Protein', color: '#f89406'},
    {key: 'Multimer', label: 'Multimer', color: '#6a09c5'},
    {key: 'PFRAG', label: 'Protein fragment', color: '#f5e214'},
];

type Row = { name: string; count: number; percentage: number; folded?: Row[] };

// The card has a fixed height: past this many rows, the smallest species fold into one "Other" row.
const MAX_ROWS = 8;

const BAR_HEIGHT = 12;

const BiomoleculeBySpeciesBarChart: React.FC<{ biomoleculeStatistics: any[] }> = ({biomoleculeStatistics}) => {
    const [selectedType, setSelectedType] = useState<string>('Protein');

    const rowsByType = useMemo(() => {
        const result: { [type: string]: { rows: Row[]; total: number } } = {};
        biomoleculeStatistics.forEach((stat: any) => {
            if (!stat.bySpecies) return;
            // Merge entries by name; entries without a species name go under one "Unknown species" row.
            const counts = new Map<string, number>();
            (Object.values(stat.bySpecies) as { name: string | null; count: number }[]).forEach(e => {
                const name = e.name || 'Unknown species';
                counts.set(name, (counts.get(name) || 0) + e.count);
            });
            const total = Array.from(counts.values()).reduce((sum, c) => sum + c, 0);
            result[stat.type] = {
                total,
                rows: Array.from(counts, ([name, count]) => ({name, count}))
                    .filter(e => e.count > 0)
                    .map(e => ({name: e.name, count: e.count, percentage: total ? (e.count / total) * 100 : 0}))
                    .sort((a, b) => b.count - a.count),
            };
        });
        return result;
    }, [biomoleculeStatistics]);

    const current = rowsByType[selectedType];
    const barColor = TYPES.find(t => t.key === selectedType)?.color || 'var(--mdb-primary)';
    const max = current && current.rows.length ? current.rows[0].count : 1;

    let visibleRows: Row[] = current ? current.rows : [];
    if (visibleRows.length > MAX_ROWS) {
        const folded = visibleRows.slice(MAX_ROWS - 1);
        const count = folded.reduce((sum, r) => sum + r.count, 0);
        visibleRows = [
            ...visibleRows.slice(0, MAX_ROWS - 1),
            {
                name: `Other (${folded.length} species)`,
                count,
                percentage: folded.reduce((sum, r) => sum + r.percentage, 0),
                folded,
            },
        ];
    }
    // Bar length is log-scaled so the small species stay visible next to human; exact counts are labelled.
    const logPosition = (count: number) => (Math.log10(count + 1) / Math.log10(max + 1)) * 100;
    const gridColumns = 'minmax(110px, 38%) 1fr 86px';

    const formatPercentage = (p: number) => p >= 1 ? `${Math.round(p)}%` : '<1%';

    return (
        <Box sx={{px: 2, pb: 1}}>
            <Box sx={{display: 'flex', justifyContent: 'center', mb: 1}}>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={selectedType}
                    onChange={(_, value) => value && setSelectedType(value)}
                    aria-label="Biomolecule type"
                >
                    {TYPES.filter(t => rowsByType[t.key]).map(t => (
                        <ToggleButton key={t.key} value={t.key} sx={{textTransform: 'none', px: 1.5}}>
                            <Box component="span" sx={{width: 10, height: 10, borderRadius: '50%', background: t.color, mr: 0.75, flexShrink: 0}}/>
                            {t.label}
                            <Box component="span" sx={{ml: 0.75, color: 'var(--mdb-muted)', fontSize: '0.8em'}}>
                                {rowsByType[t.key].total.toLocaleString()}
                            </Box>
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
            </Box>

            {current && (
                <Box
                    role="table"
                    aria-label={`${selectedType} entries by species`}
                    sx={{display: 'flex', flexDirection: 'column', gap: '2px'}}
                >
                    {visibleRows.map(row => {
                        const icon = SPECIES_ICONS[row.name];
                        return (
                            <Tooltip
                                key={row.name}
                                placement="top"
                                title={row.folded ? (
                                    <Box>
                                        {row.folded.map(f => (
                                            <Box key={f.name}>{f.name}: {f.count.toLocaleString()}</Box>
                                        ))}
                                    </Box>
                                ) : `${row.name}: ${row.count.toLocaleString()} (${row.percentage.toFixed(1)}%)`}
                            >
                                <Box role="row" sx={{
                                    display: 'grid',
                                    gridTemplateColumns: gridColumns,
                                    columnGap: 1.5,
                                    alignItems: 'center',
                                    borderRadius: 1,
                                    '&:hover': {background: 'var(--mdb-primary-soft)'},
                                    '&:hover .bar': {filter: 'brightness(0.85)'},
                                    '&:hover .label': {color: 'var(--mdb-text)', fontWeight: 600},
                                }}>
                                    <Box role="cell" className="label" sx={{
                                        display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0,
                                        fontSize: '0.8rem', fontStyle: row.folded ? 'normal' : 'italic', color: 'var(--mdb-muted)',
                                    }}>
                                        <Box sx={{width: 18, height: 18, flexShrink: 0, display: 'flex'}}>
                                            {icon && <img src={icon} alt="" width={18} height={18}/>}
                                        </Box>
                                        <Box component="span" sx={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                                            {row.name}
                                        </Box>
                                    </Box>
                                    <Box role="cell" sx={{height: BAR_HEIGHT + 8, display: 'flex', alignItems: 'center', position: 'relative'}}>
                                        <Box className="bar" sx={{
                                            position: 'relative',
                                            height: BAR_HEIGHT,
                                            width: `${logPosition(row.count)}%`,
                                            minWidth: 3,
                                            background: barColor,
                                            borderRadius: '0 4px 4px 0',
                                            transition: 'width 300ms ease',
                                        }}/>
                                    </Box>
                                    <Box role="cell" sx={{fontSize: '0.75rem', color: 'var(--mdb-text)', textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
                                        {row.count.toLocaleString()}
                                        <Box component="span" sx={{color: 'var(--mdb-muted)', ml: 0.5}}>
                                            {formatPercentage(row.percentage)}
                                        </Box>
                                    </Box>
                                </Box>
                            </Tooltip>
                        );
                    })}
                </Box>
            )}
        </Box>
    );
};

export default BiomoleculeBySpeciesBarChart;
