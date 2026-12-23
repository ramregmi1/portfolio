#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
#define MAX 100
typedef struct { char name[80]; int mark; } Student;
static int read_line(char *s, size_t n) {
    if (!fgets(s, n, stdin)) return 0;
    size_t i = strcspn(s, "\n");
    if (s[i] == '\n') s[i] = '\0';
    else { int c; while ((c=getchar())!='\n' && c!=EOF) {} }
    return 1;
}
static int number(const char *prompt, int min, int max, int *out) {
    char s[64], *end; long v;
    printf("%s", prompt);
    if (!read_line(s,sizeof s)) return 0;
    errno=0; v=strtol(s,&end,10);
    if (errno || end==s || *end || v<min || v>max) { puts("Invalid input"); return -1; }
    *out=(int)v; return 1;
}
int main(void) {
    Student a[MAX]; int count=0;
    for (;;) {
        int choice, r=number("\n1 Add  2 List  3 Summary  0 Exit: ",0,3,&choice);
        if (!r || (r==1 && choice==0)) break;
        if (r<0) continue;
        if (choice==1) {
            if (count==MAX) { puts("Record limit reached"); continue; }
            printf("Name: ");
            if (!read_line(a[count].name,sizeof a[count].name)) break;
            if (!a[count].name[0]) { puts("Name required"); continue; }
            r=number("Mark (0-100): ",0,100,&a[count].mark);
            if (!r) break;
            if (r==1) count++;
        } else if (choice==2) {
            for (int i=0;i<count;i++) printf("%d. %s - %d\n",i+1,a[i].name,a[i].mark);
        } else if (count) {
            int total=0, high=0; for (int i=0;i<count;i++) {total+=a[i].mark; if(a[i].mark>high)high=a[i].mark;}
            printf("Records: %d | Average: %.2f | Highest: %d\n",count,(double)total/count,high);
        } else puts("No records");
    }
    return 0;
}
