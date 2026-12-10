#include <iostream>
#include <cmath>

namespace std;

int chicharronera(float a, float b, float c, int tamano){
    float raiz1, raiz2, discriminante;
    discriminante = (b * b) - (4 * a * c);
    if(discriminante > 0){
        raiz1 = (sqrt(discriminante) - b) / (2 * a);
        raiz2 = -raiz1;
    }
    else{
        discriminante = discriminante * -1;

    }
}

int main ()
{
    cout<< "Hola mundo";
}