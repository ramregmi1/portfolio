# CPU Scheduler — C++ OOP and operating systems
Compare First-Come First-Served, non-preemptive Shortest Job First and Round Robin. Outputs the execution timeline, waiting time and turnaround time. Uses inheritance, virtual methods, STL vectors/queues and validation.
Build: `g++ -std=c++17 -Wall -Wextra scheduler.cpp -o scheduler`
Run: `./scheduler jobs.txt fcfs`, `./scheduler jobs.txt sjf`, `./scheduler jobs.txt rr 2` (Windows: use .\scheduler.exe).
Input each row: unique ID, nonnegative arrival, positive burst. Values are simulated time units. At most 100 jobs. No real operating system scheduling is performed.
Guided practice sample.
