/* Weighted undirected graph routing with Dijkstra's algorithm. */
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>
#include <string.h>
#define MAX 100
#define INF (LLONG_MAX/4)
typedef struct { int n; long long w[MAX][MAX]; char name[MAX][32]; } Graph;
static Graph g;
static int load(const char *path) {
    FILE *f=fopen(path,"r"); int edges;
    if(!f){perror(path);return 0;}
    if(fscanf(f,"%d%d",&g.n,&edges)!=2||g.n<1||g.n>MAX||edges<0||edges>MAX*MAX){fclose(f);return 0;}
    for(int i=0;i<g.n;i++) {
        if(fscanf(f,"%31s",g.name[i])!=1){fclose(f);return 0;}
        for(int j=0;j<g.n;j++)g.w[i][j]=(i==j?0:INF);
    }
    for(int k=0;k<edges;k++){int a,b;long long weight;
        if(fscanf(f,"%d%d%lld",&a,&b,&weight)!=3||a<0||b<0||a>=g.n||b>=g.n||weight<0||weight>1000000000LL){fclose(f);return 0;}
        if(weight<g.w[a][b])g.w[a][b]=g.w[b][a]=weight;
    }
    fclose(f);return 1;
}
static int find(const char *name){for(int i=0;i<g.n;i++)if(!strcmp(g.name[i],name))return i;return -1;}
static int route(int start,int end) {
    long long dist[MAX]; int parent[MAX],visited[MAX]={0};
    for(int i=0;i<g.n;i++){dist[i]=INF;parent[i]=-1;}
    dist[start]=0;
    for(int step=0;step<g.n;step++){
        int u=-1;for(int i=0;i<g.n;i++)if(!visited[i]&&(u<0||dist[i]<dist[u]))u=i;
        if(u<0||dist[u]==INF)break;
        visited[u]=1;if(u==end)break;
        for(int v=0;v<g.n;v++)if(!visited[v]&&g.w[u][v]!=INF&&dist[u]+g.w[u][v]<dist[v]){
            dist[v]=dist[u]+g.w[u][v];parent[v]=u;
        }
    }
    if(dist[end]==INF){puts("No route found.");return 2;}
    int path[MAX],n=0;for(int v=end;v!=-1;v=parent[v])path[n++]=v;
    printf("Route: ");for(int i=n-1;i>=0;i--)printf("%s%s",g.name[path[i]],i?" -> ":"\n");
    printf("Total cost: %lld\nEdges: %d\n",dist[end],n-1);return 0;
}
int main(int argc,char **argv) {
    if(argc!=4){fprintf(stderr,"Usage: %s graph.txt START END\n",argv[0]);return 1;}
    if(!load(argv[1])){fprintf(stderr,"Invalid graph file.\n");return 1;}
    int a=find(argv[2]),b=find(argv[3]);if(a<0||b<0){fprintf(stderr,"Unknown location.\n");return 1;}
    return route(a,b);
}
