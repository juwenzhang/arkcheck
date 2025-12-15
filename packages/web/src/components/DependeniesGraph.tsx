import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Card } from 'antd';

interface DependencyGraphProps {
  data: {
    nodes: { id: string; size: number; type: string }[];
    links: { source: string; target: string }[];
  };
}

const DependencyGraph: React.FC<DependencyGraphProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 600;

    // 力导向图配置
    const simulation = d3.forceSimulation(data.nodes as d3.SimulationNodeDatum[])
      .force('link', d3.forceLink(data.links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // 绘制连线
    const link = svg.append('g')
      .selectAll('line')
      .data(data.links)
      .enter().append('line')
      .attr('stroke', '#999')
      .attr('stroke-width', 1);

    // 绘制节点
    const node = svg.append('g')
      .selectAll('circle')
      .data(data.nodes)
      .enter().append('circle')
      .attr('r', d => d.size / 10 || 5)
      .attr('fill', d => d.type === 'business' ? '#1890ff' : '#722ed1')
      .call(d3.drag<SVGCircleElement, { id: string; size: number; type: string }>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // 节点文本
    const text = svg.append('g')
      .selectAll('text')
      .data(data.nodes)
      .enter().append('text')
      .attr('dx', 12)
      .attr('dy', '.35em')
      .text(d => d.id.split('/').pop() || '');

    // 模拟 tick 事件
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as d3.SimulationNodeDatum).x ?? 0)
        .attr('y1', d => (d.source as d3.SimulationNodeDatum).y ?? 0)
        .attr('x2', d => (d.target as d3.SimulationNodeDatum).x ?? 0)
        .attr('y2', d => (d.target as d3.SimulationNodeDatum).y ?? 0);
      
      node
        .attr('cx', d => (d as d3.SimulationNodeDatum).x ?? 0)
        .attr('cy', d => (d as d3.SimulationNodeDatum).y ?? 0);

      text
        .attr('x', d => (d as d3.SimulationNodeDatum).x ?? 0)
        .attr('y', d => (d as d3.SimulationNodeDatum).y ?? 0);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

  }, [data]);

  return (
    <Card style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg ref={svgRef} width={800} height={600}></svg>
    </Card>
  );
};

export default DependencyGraph;