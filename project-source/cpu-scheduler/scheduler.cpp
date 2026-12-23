#include <algorithm>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <memory>
#include <queue>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>
struct Process { std::string id; int arrival=0, burst=0, remaining=0, finish=0; };
struct Slice { std::string id; int begin,end; };
class Scheduler {
protected:
    std::vector<Process> p; std::vector<Slice> trace;
    void runPart(size_t i,int &time,int amount) {
        trace.push_back({p[i].id,time,time+amount});
        time+=amount;p[i].remaining-=amount;
        if(p[i].remaining==0)p[i].finish=time;
    }
    void idle(int &time,int next) {if(next>time){trace.push_back({"IDLE",time,next});time=next;}}
public:
    explicit Scheduler(std::vector<Process> jobs):p(std::move(jobs)) {}
    virtual ~Scheduler()=default;
    virtual void simulate()=0;
    void print() {
        double totalWait=0,totalTurn=0;
        std::cout<<"Timeline\n";for(auto &s:trace)std::cout<<s.begin<<"-"<<s.end<<" "<<s.id<<"\n";
        std::cout<<"PID Arrival Burst Finish Wait Turnaround\n";
        for(auto &j:p){int turn=j.finish-j.arrival,wait=turn-j.burst; totalWait+=wait;totalTurn+=turn;std::cout<<j.id<<" "<<j.arrival<<" "<<j.burst<<" "<<j.finish<<" "<<wait<<" "<<turn<<"\n";}
        std::cout<<std::fixed<<std::setprecision(2)<<"Average wait: "<<totalWait/p.size()<<"\nAverage turnaround: "<<totalTurn/p.size()<<"\n";
    }
};
class NonPreemptive:public Scheduler{
    bool shortest;
public: NonPreemptive(std::vector<Process> jobs,bool sjf):Scheduler(std::move(jobs)),shortest(sjf){}
    void simulate() override{
        int time=0; size_t finished=0;
        while(finished<p.size()){
            int best=-1,next=1000000000;
            for(size_t i=0;i<p.size();++i)if(p[i].remaining>0){
                if(p[i].arrival>time){next=std::min(next,p[i].arrival);continue;}
                if(best<0||(shortest && p[i].burst<p[best].burst)||((!shortest||p[i].burst==p[best].burst)&&p[i].arrival<p[best].arrival))best=(int)i;
            }
            if(best<0){idle(time,next);continue;}runPart(best,time,p[best].remaining);++finished;
        }
    }
};
class RoundRobin:public Scheduler {
    int quantum;
public: RoundRobin(std::vector<Process> jobs,int q):Scheduler(std::move(jobs)),quantum(q){}
    void simulate() override{
        std::stable_sort(p.begin(),p.end(),[](auto&a,auto&b){return a.arrival<b.arrival;});
        std::queue<size_t> queue;size_t next=0;int time=0;
        auto admit=[&](){while(next<p.size()&&p[next].arrival<=time)queue.push(next++);};
        while(next<p.size()||!queue.empty()){
            admit();if(queue.empty()){idle(time,p[next].arrival);admit();}
            auto i=queue.front();queue.pop();runPart(i,time,std::min(quantum,p[i].remaining));admit();
            if(p[i].remaining>0)queue.push(i);
        }
    }
};
int main(int argc,char**argv){
    try{
        if(argc<3||argc>4)throw std::runtime_error("Usage: scheduler jobs.txt fcfs|sjf|rr [quantum]");
        std::ifstream f(argv[1]);if(!f)throw std::runtime_error("Cannot open input file");
        std::vector<Process> jobs;std::string line;
        while(std::getline(f,line)){
            if(line.empty()||line[0]=='#')continue;
            Process j;std::istringstream row(line);std::string extra;
            if(!(row>>j.id>>j.arrival>>j.burst)||(row>>extra)||j.arrival<0||j.arrival>10000||j.burst<1||j.burst>10000||jobs.size()>=100||std::any_of(jobs.begin(),jobs.end(),[&](auto &x){return x.id==j.id;}))throw std::runtime_error("Invalid or duplicate job");
            j.remaining=j.burst;jobs.push_back(j);
        }
        if(jobs.empty())throw std::runtime_error("No jobs");
        std::unique_ptr<Scheduler>s;std::string policy=argv[2];
        if(policy=="rr"){int q=2;if(argc==4){size_t used;q=std::stoi(argv[3],&used);if(used!=std::string(argv[3]).size()||q<1||q>10000)throw std::runtime_error("Invalid quantum");}s=std::make_unique<RoundRobin>(jobs,q);}
        else if((policy=="fcfs"||policy=="sjf")&&argc==3)s=std::make_unique<NonPreemptive>(jobs,policy=="sjf");
        else throw std::runtime_error("Unknown scheduling policy or unexpected argument");
        s->simulate();s->print();
    }catch(const std::exception&e){std::cerr<<e.what()<<"\n";return 1;}
}
