// LPI React Flow Implementation
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the LPI page and the container exists
    const reactFlowContainer = document.getElementById('react-flow-container');
    if (!reactFlowContainer) return;

    // Get React Flow components
    const ReactFlow = window.ReactFlow.default;
    const { Background, Controls, MiniMap } = window.ReactFlow;
    const { useState, useCallback, useEffect } = React;
    
    // Custom node components
    const LPINode = ({ data }) => {
        return (
            <div className="lpi-flow-node root-node">
                <div className="node-title">{data.name}</div>
                <div className="node-unit">{data.unit}</div>
                {data.progress !== undefined && (
                    <div className="node-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-value" 
                                style={{ width: `${data.progress}%` }}
                            ></div>
                        </div>
                        <div className="progress-text">{data.progress}%</div>
                    </div>
                )}
                <div className="node-tooltip">
                    <div>Güncel Değer: {data.current_value}</div>
                    <div>Hedef: {data.target_value}</div>
                </div>
            </div>
        );
    };

    const SubLPINode = ({ data }) => {
        return (
            <div className="lpi-flow-node sub-node">
                <div className="node-title">{data.name}</div>
                <div className="node-unit">{data.unit}</div>
                <div className="node-tooltip">
                    <div>SUB-LPI</div>
                </div>
            </div>
        );
    };

    const IndicatorNode = ({ data }) => {
        return (
            <div className="lpi-flow-node indicator-node">
                <div className="node-title">{data.name}</div>
                <div className="indicator-unit">{data.unit}</div>
                <div className="indicator-details">
                    <div className="detail-item">
                        <span className="detail-label">Ölçüm:</span>
                        <span className="detail-value">{data.measurement_unit}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Sıklık:</span>
                        <span className="detail-value">{data.measurement_frequency}</span>
                    </div>
                </div>
                {data.progress !== undefined && (
                    <div className="node-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-value" 
                                style={{ width: `${data.progress}%` }}
                            ></div>
                        </div>
                        <div className="progress-text">{data.progress}%</div>
                    </div>
                )}
                <div className="node-tooltip">
                    <div>Başlangıç: {data.initial_value}</div>
                    <div>Hedef: {data.target_value}</div>
                    <div>Güncel: {data.current_value}</div>
                </div>
            </div>
        );
    };

    // Main React Flow App
    const LPIFlowApp = () => {
        const [nodes, setNodes] = useState([]);
        const [edges, setEdges] = useState([]);
        const [lpiData, setLpiData] = useState([]);
        
        // Fetch LPI data from the server
        useEffect(() => {
            fetch('/api/lpi_list')
                .then(response => response.json())
                .then(data => {
                    setLpiData(data);
                    const { nodes, edges } = generateFlowElements(data);
                    setNodes(nodes);
                    setEdges(edges);
                })
                .catch(error => console.error('Error fetching LPI data:', error));
        }, []);
        
        // Generate nodes and edges from LPI data
        const generateFlowElements = (lpiList) => {
            const nodes = [];
            const edges = [];
            let nodeId = 1;
            
            lpiList.forEach((lpi, lpiIndex) => {
                // Add LPI root node
                const lpiNodeId = `lpi-${nodeId++}`;
                nodes.push({
                    id: lpiNodeId,
                    type: 'lpiNode',
                    data: { 
                        ...lpi,
                        name: lpi.name || 'LPI',
                        unit: lpi.unit || 'Unit',
                        progress: lpi.progress || 0
                    },
                    position: { x: 300, y: lpiIndex * 400 },
                    draggable: true,
                });
                
                // Add SUB-LPI nodes if available
                if (lpi.sub_lpi || (lpi.indicators && lpi.indicators.length > 0)) {
                    const leftSubLpiId = `sub-lpi-${nodeId++}`;
                    const rightSubLpiId = `sub-lpi-${nodeId++}`;
                    
                    // Left SUB-LPI
                    nodes.push({
                        id: leftSubLpiId,
                        type: 'subLpiNode',
                        data: { 
                            name: lpi.sub_lpi || 'SUB-LPI',
                            unit: lpi.sub_unit || 'SUB-Unit'
                        },
                        position: { x: 150, y: lpiIndex * 400 + 120 },
                        draggable: true,
                    });
                    
                    // Right SUB-LPI
                    nodes.push({
                        id: rightSubLpiId,
                        type: 'subLpiNode',
                        data: { 
                            name: lpi.sub_lpi || 'SUB-LPI',
                            unit: lpi.sub_unit || 'SUB-Unit'
                        },
                        position: { x: 450, y: lpiIndex * 400 + 120 },
                        draggable: true,
                    });
                    
                    // Connect LPI to SUB-LPIs
                    edges.push({
                        id: `edge-${lpiNodeId}-${leftSubLpiId}`,
                        source: lpiNodeId,
                        target: leftSubLpiId,
                        animated: false,
                    });
                    
                    edges.push({
                        id: `edge-${lpiNodeId}-${rightSubLpiId}`,
                        source: lpiNodeId,
                        target: rightSubLpiId,
                        animated: false,
                    });
                    
                    // Add indicators and connect to SUB-LPIs
                    if (lpi.indicators && lpi.indicators.length > 0) {
                        const halfIndicators = Math.floor(lpi.indicators.length / 2);
                        
                        // Left side indicators
                        lpi.indicators.slice(0, halfIndicators).forEach((indicator, idx) => {
                            const indicatorId = `indicator-${nodeId++}`;
                            nodes.push({
                                id: indicatorId,
                                type: 'indicatorNode',
                                data: { 
                                    ...indicator,
                                    name: indicator.name || `Takip İndikatörü ${idx + 1}`,
                                    unit: indicator.unit || '',
                                    measurement_unit: indicator.measurement_unit || '',
                                    measurement_frequency: indicator.measurement_frequency || '',
                                    initial_value: indicator.initial_value || 0,
                                    target_value: indicator.target_value || 0,
                                    current_value: indicator.current_value || 0,
                                    progress: indicator.progress || 0
                                },
                                position: { x: 50 + (idx % 2) * 200, y: lpiIndex * 400 + 220 + Math.floor(idx / 2) * 100 },
                                draggable: true,
                            });
                            
                            edges.push({
                                id: `edge-${leftSubLpiId}-${indicatorId}`,
                                source: leftSubLpiId,
                                target: indicatorId,
                                animated: false,
                            });
                        });
                        
                        // Right side indicators
                        lpi.indicators.slice(halfIndicators).forEach((indicator, idx) => {
                            const indicatorId = `indicator-${nodeId++}`;
                            nodes.push({
                                id: indicatorId,
                                type: 'indicatorNode',
                                data: { 
                                    ...indicator,
                                    name: indicator.name || `Takip İndikatörü ${idx + halfIndicators + 1}`,
                                    unit: indicator.unit || '',
                                    measurement_unit: indicator.measurement_unit || '',
                                    measurement_frequency: indicator.measurement_frequency || '',
                                    initial_value: indicator.initial_value || 0,
                                    target_value: indicator.target_value || 0,
                                    current_value: indicator.current_value || 0,
                                    progress: indicator.progress || 0
                                },
                                position: { x: 350 + (idx % 2) * 200, y: lpiIndex * 400 + 220 + Math.floor(idx / 2) * 100 },
                                draggable: true,
                            });
                            
                            edges.push({
                                id: `edge-${rightSubLpiId}-${indicatorId}`,
                                source: rightSubLpiId,
                                target: indicatorId,
                                animated: false,
                            });
                        });
                    }
                }
            });
            
            return { nodes, edges };
        };
        
        // Handle edge connections
        const onConnect = useCallback(
            (params) => setEdges((eds) => window.ReactFlow.addEdge(params, eds)),
            [setEdges]
        );
        
        // Handle node changes (e.g., dragging)
        const onNodesChange = useCallback(
            (changes) => setNodes((nds) => window.ReactFlow.applyNodeChanges(changes, nds)),
            [setNodes]
        );
        
        // Handle edge changes
        const onEdgesChange = useCallback(
            (changes) => setEdges((eds) => window.ReactFlow.applyEdgeChanges(changes, eds)),
            [setEdges]
        );
        
        // Create node types object
        const nodeTypes = {
            lpiNode: LPINode,
            subLpiNode: SubLPINode,
            indicatorNode: IndicatorNode
        };
        
        // Connect form changes to React Flow
        useEffect(() => {
            // Listen for form changes in the LPI form
            const lpiForm = document.getElementById('lpiForm');
            if (lpiForm) {
                const formInputs = lpiForm.querySelectorAll('input, select, textarea');
                
                formInputs.forEach(input => {
                    input.addEventListener('change', () => {
                        // Get form data
                        const formData = new FormData(lpiForm);
                        const lpiName = formData.get('lpi_name');
                        const unit = formData.get('unit');
                        const subLpi = formData.get('sub_lpi');
                        const subUnit = formData.get('sub_unit');
                        
                        // Create a temporary LPI object with indicators
                        const indicators = [];
                        const indicatorInputs = lpiForm.querySelectorAll('[name^="indicators"]');
                        const indicatorData = {};
                        
                        indicatorInputs.forEach(input => {
                            const matches = input.name.match(/indicators\[(\d+)\]\[(.+)\]/);
                            if (matches) {
                                const index = parseInt(matches[1]);
                                const field = matches[2];
                                
                                if (!indicatorData[index]) {
                                    indicatorData[index] = {};
                                }
                                
                                indicatorData[index][field] = input.value;
                            }
                        });
                        
                        // Convert indicator data to array
                        Object.values(indicatorData).forEach(indicator => {
                            if (indicator.name) {
                                indicators.push(indicator);
                            }
                        });
                        
                        // Create temporary LPI object
                        const tempLpi = {
                            name: lpiName,
                            unit: unit,
                            sub_lpi: subLpi,
                            sub_unit: subUnit,
                            indicators: indicators,
                            progress: 0
                        };
                        
                        // Update React Flow with the new data
                        const { nodes, edges } = generateFlowElements([tempLpi]);
                        setNodes(nodes);
                        setEdges(edges);
                    });
                });
            }
        }, []);
        
        return (
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
            >
                <Controls />
                <MiniMap />
                <Background variant="dots" gap={12} size={1} />
            </ReactFlow>
        );
    };
    
    // Render the React Flow app
    ReactDOM.render(
        <LPIFlowApp />,
        reactFlowContainer
    );
    
    // Connect toggle buttons to show/hide tree view
    const toggleViewBtn = document.getElementById('toggle-view');
    const toggleViewBackBtn = document.getElementById('toggle-view-back');
    const tableView = document.getElementById('table-view');
    const treeView = document.getElementById('tree-view');
    
    if (toggleViewBtn && toggleViewBackBtn && tableView && treeView) {
        toggleViewBtn.addEventListener('click', function() {
            tableView.classList.add('hidden');
            treeView.classList.remove('hidden');
        });
        
        toggleViewBackBtn.addEventListener('click', function() {
            treeView.classList.add('hidden');
            tableView.classList.remove('hidden');
        });
    }
});
