const showing = document.getElementById('showing');

// show function
function show(element){
    showing.value += element;
}

// clear function
function clear_display(){
    showing.value = '';
}

// calculate function
function calculate(){
    try{
        result = eval(showing.value);
        showing.value = result.toFixed(4);

    }catch(error){
        showing.value = 'Error';
        setTimeout(()=>{showing.value = ''}, 2000)
    }
}
