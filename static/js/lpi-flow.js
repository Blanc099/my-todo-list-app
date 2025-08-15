// LPI Tree Topology with React Flow
import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Custom node types
const nodeTypes = {
  lpiNode: LPINode,
  subLpiNode: SubLPINode,
  indicatorNode: IndicatorNode,
};

// Custom node components
function LPINode({ data }) {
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
    </div>
  );
}

function SubLPINode({ data }) {
  return (
    <div className="lpi-flow-node sub-node">
      <div className="node-title">{data.name}</div>
      <div className="node-unit">{data.unit}</div>
    </div>
  );
}

function IndicatorNode({ data }) {
  return (
    <div className="lpi-flow-node indicator-node">
      <div className="node-title">{data.name}</div>
      <div className="node-details">
        <div className="detail-item">
          <span className="detail-label">Birim:</span>
          <span className="detail-value">{data.unit}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Ölçüm:</span>
          <span className="detail-value">{data.measurement_unit}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Sıklık:</span>
          <span className="detail-value">{data.measurement_frequency}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Hedef:</span>
          <span className="detail-value">{data.target_value}</span>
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
    </div>
  );
}

// Main React Flow component
function LPIFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [lpiData, setLpiData] = useState([]);
  const reactFlowInstance = useReactFlow();
  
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
          name: lpi.name,
          unit: lpi.unit,
          progress: lpi.progress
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
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  // Fit view to show all nodes
  const onLayout = useCallback(() => {
    if (reactFlowInstance) {
      reactFlowInstance.fitView({ padding: 0.2 });
    }
  }, [reactFlowInstance]);
  
  return (
    <div className="lpi-flow-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
      >
        <Controls />
        <MiniMap />
        <Background variant="dots" gap={12} size={1} />
        <Panel position="top-right">
          <button onClick={onLayout} className="layout-button">
            Görünümü Düzenle
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

// Wrap with ReactFlow provider
function LPIFlowWrapper() {
  return (
    <ReactFlowProvider>
      <LPIFlow />
    </ReactFlowProvider>
  );
}

// Initialize React component when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const treeViewContainer = document.getElementById('tree-view');
  if (treeViewContainer) {
    ReactDOM.render(<LPIFlowWrapper />, treeViewContainer);
  }
});
