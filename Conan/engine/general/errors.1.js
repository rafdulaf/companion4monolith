if (window.location.search && window.location.search.substring(1).split("&").indexOf("error") != -1)
{
    function showError(message)
    {
        // Errors may occur before the application is able to display a toast
        if (typeof About !== "undefined" && window.jQuery && document.body)
        {
            About.errorToast(message, 60);
        }
        else
        {
            alert(message);
        }
    }

    window.onerror = function (msg, url, line, col, error) {
        var chaine = msg.toLowerCase();
        var souschaine = "script error";
        if (chaine.indexOf(souschaine) > -1)
        {
            showError('Script Error: see console');
        } 
        else 
        {
            var origin = window.location.href.substring(0, window.location.href.lastIndexOf("/", window.location.href.lastIndexOf("/") - 1));
            
            var message = 
                msg + "\n"
                + "at " + url  + ":" + line + ":" + col + "\n\n"
                + (error && error.stack ? error.stack : JSON.stringify(error));

            showError(message.replaceAll(origin, ''));
        }

        return false;
    };
}