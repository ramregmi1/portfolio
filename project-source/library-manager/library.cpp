#include <iostream>
#include <string>
#include <vector>
#include <sstream>
class Book {
    std::string title; bool borrowed=false;
public:
    explicit Book(std::string name): title(std::move(name)) {}
    bool borrow() { if(borrowed) return false; borrowed=true; return true; }
    bool giveBack() { if(!borrowed) return false; borrowed=false; return true; }
    void print() const { std::cout<<title<<" — "<<(borrowed?"Borrowed":"Available")<<'\n'; }
};
int main() {
    std::vector<Book> books; std::string input;
    for (;;) {
        std::cout<<"\n1 Add book  2 List  3 Borrow  4 Return  0 Exit: ";
        if(!std::getline(std::cin,input)||input=="0") break;
        if(input=="1") { std::cout<<"Title: "; if(!std::getline(std::cin,input))break; if(input.empty())std::cout<<"Title required\n"; else books.emplace_back(input); }
        else if(input=="2") { for(size_t i=0;i<books.size();++i){std::cout<<i+1<<". ";books[i].print();} }
        else if(input=="3"||input=="4") {
            bool borrowing=input=="3"; std::cout<<"Book number: ";
            if(!std::getline(std::cin,input))break;
            std::istringstream ss(input); size_t id; char extra;
            if(!(ss>>id)||(ss>>extra)||id==0||id>books.size()){std::cout<<"Invalid selection\n";continue;}
            bool ok=borrowing?books[id-1].borrow():books[id-1].giveBack();
            std::cout<<(ok?"Updated":"Already in requested state")<<'\n';
        } else std::cout<<"Invalid option\n";
    }
}
