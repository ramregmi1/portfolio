# Route Engine — C / DSA
A weighted graph routing tool demonstrating graph representation, shortest-path computation, path reconstruction and error handling. Graph is fictional; costs are arbitrary units, not real navigation directions.

Compile: `gcc -std=c99 -Wall -Wextra route.c -o route`
Run: `./route graph.txt Campus Station` (Windows: ` .\route.exe graph.txt Campus Station`).
Expected cost 10; Campus → Library → Lab → Cafeteria → Station.
The first line of graph.txt is vertex count and edge count; then unique vertex names, then zero-based endpoints and nonnegative weights. Up to 100 vertices; duplicate edges use smallest weight. Negative weights are rejected. Unreachable nodes return exit code 2.
Algorithm: Dijkstra with an adjacency matrix; O(V²) time, O(V²) space.
Guided practice sample, ready to study and extend.
